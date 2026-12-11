#!/usr/bin/env python3
"""
Lichess Open Puzzles bazasidan (CC0, 100% bepul) har bir ELO darajasiga
1000 tadan jami ~5000 ta sara masalani oqim (streaming) orqali yuklab,
backend/puzzles.db (SQLite) bazasiga saqlovchi skript.

Foydalanish (Termux yoki Linux):
    pkg install zstd curl python -y   # (Termuxda bir marta)
    python3 backend/import_lichess.py
"""
import csv
import io
import json
import os
import shutil
import sqlite3
import subprocess
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "puzzles.db")
SEED_PATH = os.path.join(BASE_DIR, "seed_puzzles.json")
LICHESS_URL = "https://database.lichess.org/lichess_db_puzzle.csv.zst"

# Har bir ELO darajasi uchun maqsad soni (jami 5000 ta ~ 1.2 MB SQLite)
TIERS = [
    (400, 599, 1000),
    (600, 999, 1000),
    (1000, 1499, 1000),
    (1500, 1999, 1000),
    (2000, 2600, 1000),
]

THEME_UZ = {
    "mateIn1": "1 yurishda mat",
    "mateIn2": "2 yurishda mat",
    "mateIn3": "3 yurishda mat",
    "mateIn4": "4 yurishda mat",
    "backRankMate": "Orqa qator mati",
    "smotheredMate": "Bo‘g‘ma mat (Smothered)",
    "arabianMate": "Arab mati",
    "anastasiaMate": "Anastasiya mati",
    "bodenMate": "Boden mati",
    "fork": "Vilka (Fork)",
    "pin": "Bog‘lash (Pin)",
    "skewer": "Shashka (Skewer)",
    "sacrifice": "Chiroyli qurbonlik",
    "discoveredAttack": "Ochiq zarba",
    "deflection": "Chalg‘itish (Deflection)",
    "hangingPiece": "Himoyasiz figura",
    "promotion": "Piyodani chiqarish",
    "underPromotion": "Kichik figuraga chiqish",
    "kingsideAttack": "Shoh qanotiga hujum",
    "endgame": "Endshpil taktikasi",
    "opening": "Debyut tuzog‘i",
    "middlegame": "O‘yin o‘rtasi taktikasi",
    "doubleCheck": "Qo‘sh shoh",
    "trappedPiece": "Qopqondagi figura",
    "quietMove": "Sokin hal qiluvchi yurish",
}


def make_uz_title(themes_str: str) -> str:
    tags = themes_str.split()
    for t in tags:
        if t in THEME_UZ:
            return THEME_UZ[t]
    return "Taktik masala"


def init_db(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS puzzles (
            id TEXT PRIMARY KEY,
            fen TEXT NOT NULL,
            moves TEXT NOT NULL,
            rating INTEGER NOT NULL,
            themes TEXT NOT NULL,
            title TEXT NOT NULL
        )
        """
    )
    conn.execute("CREATE INDEX IF NOT EXISTS idx_puzzles_rating ON puzzles(rating)")
    conn.commit()


def seed_curated(conn: sqlite3.Connection) -> int:
    if not os.path.exists(SEED_PATH):
        return 0
    with open(SEED_PATH, "r", encoding="utf-8") as f:
        items = json.load(f)
    rows = [
        (p["id"], p["fen"], p["moves"], int(p["rating"]), p["themes"], p["title"])
        for p in items
    ]
    conn.executemany(
        "INSERT OR REPLACE INTO puzzles (id, fen, moves, rating, themes, title) VALUES (?, ?, ?, ?, ?, ?)",
        rows,
    )
    conn.commit()
    return len(rows)


def stream_lichess_rows():
    # 1-usul: curl + zstd (eng tez va xotira tejamkor)
    if shutil.which("curl") and shutil.which("zstd"):
        print("🌐 Lichess bazasiga oqim (curl | zstd) orqali ulanilmoqda...")
        curl_p = subprocess.Popen(
            ["curl", "-sL", LICHESS_URL],
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
        )
        zstd_p = subprocess.Popen(
            ["zstd", "-dc"],
            stdin=curl_p.stdout,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
        )
        assert curl_p.stdout is not None
        curl_p.stdout.close()
        try:
            text_stream = io.TextIOWrapper(zstd_p.stdout, encoding="utf-8", errors="ignore")
            reader = csv.reader(text_stream)
            for row in reader:
                yield row
        finally:
            try:
                zstd_p.terminate()
                curl_p.terminate()
            except Exception:
                pass
        return

    # 2-usul: Python zstandard moduli
    try:
        import urllib.request
        import zstandard as zstd

        print("🌐 Lichess bazasiga Python zstandard orqali ulanilmoqda...")
        req = urllib.request.urlopen(LICHESS_URL, timeout=20)
        dctx = zstd.ZstdDecompressor()
        with dctx.stream_reader(req) as reader_stream:
            text_stream = io.TextIOWrapper(reader_stream, encoding="utf-8", errors="ignore")
            for row in csv.reader(text_stream):
                yield row
        return
    except ImportError:
        pass

    print("⚠️  zstd yoki Python zstandard topilmadi!")
    print("    Termuxda o‘rnatish: pkg install zstd curl -y")
    print("    Yoki Python orqali: pip install zstandard")
    sys.exit(1)


def main():
    conn = sqlite3.connect(DB_PATH)
    init_db(conn)
    seeded = seed_curated(conn)
    print(f"✅ Zaxira (curated) masalalar kiritildi: {seeded} ta")

    if "--seed-only" in sys.argv:
        total = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        print(f"📦 SQLite bazasi tayyor ({DB_PATH}): jami {total} ta masala")
        conn.close()
        return

    counts = [0] * len(TIERS)
    targets = [t[2] for t in TIERS]
    batch = []
    scanned = 0

    for row in stream_lichess_rows():
        if len(row) < 8 or row[0] == "PuzzleId":
            continue
        scanned += 1
        pid, fen, moves = row[0], row[1], row[2]
        try:
            rating = int(row[3])
            popularity = int(row[5])
        except ValueError:
            continue
        themes = row[7]

        # Faqat yuqori sifatli (mashhur) Lichess masalalarini saralaymiz
        if popularity < 75:
            continue

        for idx, (lo, hi, limit) in enumerate(TIERS):
            if counts[idx] < limit and lo <= rating <= hi:
                batch.append((pid, fen, moves, rating, themes, make_uz_title(themes)))
                counts[idx] += 1
                break

        if len(batch) >= 500:
            conn.executemany(
                "INSERT OR IGNORE INTO puzzles (id, fen, moves, rating, themes, title) VALUES (?, ?, ?, ?, ?, ?)",
                batch,
            )
            conn.commit()
            batch.clear()
            print(
                f"   Skanerlandi: {scanned:,} | Yig‘ildi: {sum(counts)}/{sum(targets)} {counts}"
            )

        if all(counts[i] >= targets[i] for i in range(len(TIERS))):
            break

    if batch:
        conn.executemany(
            "INSERT OR IGNORE INTO puzzles (id, fen, moves, rating, themes, title) VALUES (?, ?, ?, ?, ?, ?)",
            batch,
        )
        conn.commit()

    conn.execute("VACUUM")
    total = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
    size_kb = os.path.getsize(DB_PATH) / 1024
    conn.close()
    print(f"🎉 Tayyor! {DB_PATH} ichida {total} ta masala ({size_kb:.1f} KB).")


if __name__ == "__main__":
    main()

