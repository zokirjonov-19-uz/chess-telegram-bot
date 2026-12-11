import asyncio
import json
import os
import hashlib
import sqlite3
from datetime import datetime, timezone, timedelta
from typing import Dict, List
from urllib.parse import quote
from aiohttp import web, WSMsgType
from aiogram import Bot, Dispatcher, types
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN", "YOUR_BOT_TOKEN")
WEBAPP_URL = os.getenv("WEBAPP_URL", "https://sizning-domeningiz.uz").rstrip("/")
PORT = int(os.getenv("PORT", "8080"))

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUZZLES_DB_PATH = os.path.join(BASE_DIR, "puzzles.db")
SEED_PUZZLES_PATH = os.path.join(BASE_DIR, "seed_puzzles.json")

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

BOT_USERNAME = ""
ROOMS: Dict[str, dict] = {}


def init_puzzles_db() -> int:
    conn = sqlite3.connect(PUZZLES_DB_PATH)
    try:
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
        count = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        if count == 0 and os.path.exists(SEED_PUZZLES_PATH):
            with open(SEED_PUZZLES_PATH, "r", encoding="utf-8") as f:
                seed_items = json.load(f)
            conn.executemany(
                "INSERT OR IGNORE INTO puzzles (id, fen, moves, rating, themes, title) VALUES (?, ?, ?, ?, ?, ?)",
                [
                    (p["id"], p["fen"], p["moves"], int(p["rating"]), p["themes"], p["title"])
                    for p in seed_items
                ],
            )
            conn.commit()
            count = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        return count
    finally:
        conn.close()


def query_puzzles(
    min_elo: int,
    max_elo: int,
    limit: int,
    exclude_ids: List[str],
    theme_tags: List[str],
) -> tuple:
    conn = sqlite3.connect(PUZZLES_DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        total_in_db = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        exclude_clean = [eid.strip() for eid in exclude_ids if eid.strip()][:200]
        tags_clean = [t.strip() for t in theme_tags if t.strip()][:20]

        def run_fetch(use_elo: bool, use_exclude: bool, use_theme: bool):
            clauses = []
            params: list = []

            if use_elo:
                clauses.append("rating BETWEEN ? AND ?")
                params.extend([min_elo, max_elo])

            if use_theme and tags_clean:
                or_parts = ["(' ' || themes || ' ') LIKE ?" for _ in tags_clean]
                clauses.append("(" + " OR ".join(or_parts) + ")")
                params.extend([f"% {tag} %" for tag in tags_clean])

            if use_exclude and exclude_clean:
                placeholders = ",".join("?" for _ in exclude_clean)
                clauses.append(f"id NOT IN ({placeholders})")
                params.extend(exclude_clean)

            where_sql = ("WHERE " + " AND ".join(clauses)) if clauses else ""
            if use_elo:
                order_sql = "ORDER BY RANDOM()"
            else:
                mid = (min_elo + max_elo) // 2
                order_sql = "ORDER BY ABS(rating - ?) ASC, RANDOM()"
                params.append(mid)

            sql = f"SELECT id, fen, moves, rating, themes, title FROM puzzles {where_sql} {order_sql} LIMIT ?"
            params.append(limit)
            return [dict(r) for r in conn.execute(sql, params).fetchall()]

        # 1. Aniq ELO + Mavzu + Yechilmaganlar
        rows = run_fetch(use_elo=True, use_exclude=True, use_theme=True)

        # 2. Yechilganlarni ham qo'shib (Aniq ELO + Mavzu)
        if not rows and exclude_clean:
            rows = run_fetch(use_elo=True, use_exclude=False, use_theme=True)

        # 3. Agar bu ELO oralig'ida shu mavzu kam bo'lsa, eng yaqin ELO dagi shu mavzu masalalari
        if not rows and tags_clean:
            rows = run_fetch(use_elo=False, use_exclude=True, use_theme=True)
        if not rows and tags_clean:
            rows = run_fetch(use_elo=False, use_exclude=False, use_theme=True)

        # 4. Zaxira: ELO bo'yicha eng yaqin masalalar
        if not rows:
            rows = run_fetch(use_elo=False, use_exclude=False, use_theme=False)

        return rows, total_in_db
    finally:
        conn.close()


def query_rush_puzzles(limit: int = 30) -> tuple:
    conn = sqlite3.connect(PUZZLES_DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        total_in_db = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        bands = [
            (200, 599, 6),
            (600, 999, 6),
            (1000, 1499, 6),
            (1500, 1999, 6),
            (2000, 3000, 6),
        ]
        result = []
        seen = set()
        for lo, hi, cnt in bands:
            rows = conn.execute(
                "SELECT id, fen, moves, rating, themes, title FROM puzzles WHERE rating BETWEEN ? AND ? ORDER BY RANDOM() LIMIT ?",
                (lo, hi, cnt),
            ).fetchall()
            band_items = [dict(r) for r in rows if r["id"] not in seen]
            band_items.sort(key=lambda x: x["rating"])
            for item in band_items:
                seen.add(item["id"])
                result.append(item)
        return result[:limit], total_in_db
    finally:
        conn.close()


def query_puzzles_stats() -> dict:
    conn = sqlite3.connect(PUZZLES_DB_PATH)
    try:
        total = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        tiers = {
            "200": conn.execute("SELECT COUNT(*) FROM puzzles WHERE rating BETWEEN 200 AND 599").fetchone()[0],
            "600": conn.execute("SELECT COUNT(*) FROM puzzles WHERE rating BETWEEN 600 AND 999").fetchone()[0],
            "1000": conn.execute("SELECT COUNT(*) FROM puzzles WHERE rating BETWEEN 1000 AND 1499").fetchone()[0],
            "1500": conn.execute("SELECT COUNT(*) FROM puzzles WHERE rating BETWEEN 1500 AND 1999").fetchone()[0],
            "2000": conn.execute("SELECT COUNT(*) FROM puzzles WHERE rating >= 2000").fetchone()[0],
        }
        themes = {
            "mate": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE themes LIKE '%mate%' OR themes LIKE '%Mate%'"
            ).fetchone()[0],
            "fork": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE (' ' || themes || ' ') LIKE '% fork %'"
            ).fetchone()[0],
            "pin": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE (' ' || themes || ' ') LIKE '% pin %'"
            ).fetchone()[0],
            "skewer": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE (' ' || themes || ' ') LIKE '% skewer %'"
            ).fetchone()[0],
            "sacrifice": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE (' ' || themes || ' ') LIKE '% sacrifice %'"
            ).fetchone()[0],
            "backRank": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE (' ' || themes || ' ') LIKE '% backRankMate %'"
            ).fetchone()[0],
            "discovered": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE (' ' || themes || ' ') LIKE '% discoveredAttack %'"
            ).fetchone()[0],
            "endgame": conn.execute(
                "SELECT COUNT(*) FROM puzzles WHERE (' ' || themes || ' ') LIKE '% endgame %'"
            ).fetchone()[0],
        }
        return {"total": total, "tiers": tiers, "themes": themes, "source": "sqlite"}
    finally:
        conn.close()


@dp.message(CommandStart())
async def cmd_start(message: types.Message):
    if message.from_user:
        try:
            upsert_user_record(
                tg_id=int(message.from_user.id),
                username=message.from_user.username or "",
                first_name=message.from_user.first_name or "Player",
            )
        except Exception:
            pass
    args = message.text.split(maxsplit=1)
    raw_arg = args[1].strip() if len(args) > 1 else ""
    room_id = raw_arg.replace("room_", "").strip() if raw_arg else ""

    if room_id:
        game_url = f"{WEBAPP_URL}/?room={room_id}"
        invite_link = f"https://t.me/{BOT_USERNAME}?start={room_id}" if BOT_USERNAME else game_url
        share_text = "♟ Shaxmat o‘ynaymizmi? Xonaga qo‘shilish uchun havolani bosing:"
        share_url = f"https://t.me/share/url?url={quote(invite_link)}&text={quote(share_text)}"

        kb = InlineKeyboardMarkup(inline_keyboard=[
            [
                InlineKeyboardButton(
                    text="♟ Xonaga qo‘shilish (Web App)",
                    web_app=WebAppInfo(url=game_url),
                )
            ],
            [
                InlineKeyboardButton(
                    text="🤝 Boshqa do‘stga yuborish",
                    url=share_url,
                )
            ],
        ])

        await message.answer(
            f"🤝 <b>Siz shaxmat xonasiga taklif qilindingiz!</b>\n"
            f"🔑 Xona kodi: <code>{room_id}</code>\n\n"
            f"O‘yinga darhol kirish uchun pastdagi tugmani bosing:",
            reply_markup=kb,
            parse_mode="HTML",
        )
        return

    kb = InlineKeyboardMarkup(inline_keyboard=[
        [
            InlineKeyboardButton(
                text="♟ Shaxmatni ochish (Web App)",
                web_app=WebAppInfo(url=WEBAPP_URL),
            )
        ]
    ])

    await message.answer(
        "♟ <b>Chess Bot — Shaxmat Mini App</b>\n\n"
        "• 🤖 Bot bilan 4 xil darajada o‘ynang\n"
        "• 🧩 200–2000+ ELO va mavzular bo‘yicha masalalar + 🔥 Puzzle Rush\n"
        "• 🤝 Do‘stingizni havola yoki xona kodi bilan taklif qiling\n"
        "• 📊 Har bir partiyani Chess.com uslubida tahlil qiling\n\n"
        "Boshlash uchun pastdagi tugmani bosing:",
        reply_markup=kb,
        parse_mode="HTML",
    )


async def config_handler(_request: web.Request):
    return web.json_response({
        "botUsername": BOT_USERNAME,
        "webappUrl": WEBAPP_URL,
    })


async def health_handler(_request: web.Request):
    return web.json_response({"status": "ok", "rooms": len(ROOMS)})


async def puzzles_handler(request: web.Request):
    try:
        min_elo = int(request.query.get("min_elo", "200"))
        max_elo = int(request.query.get("max_elo", "3000"))
        limit = min(50, max(1, int(request.query.get("limit", "15"))))
    except ValueError:
        min_elo, max_elo, limit = 200, 3000, 15

    exclude_raw = request.query.get("exclude", "")
    exclude_ids = exclude_raw.split(",") if exclude_raw else []
    themes_raw = request.query.get("themes", "")
    theme_tags = themes_raw.split(",") if themes_raw else []

    puzzles, total_in_db = query_puzzles(min_elo, max_elo, limit, exclude_ids, theme_tags)
    return web.json_response({
        "puzzles": puzzles,
        "totalInDb": total_in_db,
        "source": "sqlite",
    })


async def puzzles_rush_handler(request: web.Request):
    try:
        limit = min(60, max(10, int(request.query.get("limit", "30"))))
    except ValueError:
        limit = 30
    puzzles, total_in_db = query_rush_puzzles(limit)
    return web.json_response({
        "puzzles": puzzles,
        "totalInDb": total_in_db,
        "source": "sqlite",
    })



async def learn_lesson_handler(request: web.Request):
    try:
        min_elo = int(request.query.get("min_elo", "200"))
        max_elo = int(request.query.get("max_elo", "3000"))
        count = min(20, max(1, int(request.query.get("count", "10"))))
    except ValueError:
        min_elo, max_elo, count = 200, 3000, 10

    themes_raw = request.query.get("themes", "")
    theme_tags = [t.strip() for t in themes_raw.split(",") if t.strip()]
    puzzles, total_in_db = query_puzzles(min_elo, max_elo, count, [], theme_tags)
    return web.json_response({
        "challenges": puzzles,
        "totalInDb": total_in_db,
        "source": "sqlite",
    })



def query_daily_puzzle() -> dict:
    # Uzbekistan timezone (UTC+5) so the daily puzzle rolls over at midnight local time
    uz_now = datetime.now(timezone(timedelta(hours=5)))
    date_str = uz_now.strftime("%Y-%m-%d")

    conn = sqlite3.connect(PUZZLES_DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        total_in_db = conn.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        count_band = conn.execute(
            "SELECT COUNT(*) FROM puzzles WHERE rating BETWEEN 800 AND 1700"
        ).fetchone()[0]

        if count_band > 0:
            digest = int(hashlib.sha256(f"chessbot-daily-{date_str}".encode()).hexdigest(), 16)
            offset = digest % count_band
            row = conn.execute(
                "SELECT id, fen, moves, rating, themes, title FROM puzzles WHERE rating BETWEEN 800 AND 1700 ORDER BY id ASC LIMIT 1 OFFSET ?",
                (offset,),
            ).fetchone()
        elif total_in_db > 0:
            digest = int(hashlib.sha256(f"chessbot-daily-{date_str}".encode()).hexdigest(), 16)
            offset = digest % total_in_db
            row = conn.execute(
                "SELECT id, fen, moves, rating, themes, title FROM puzzles ORDER BY id ASC LIMIT 1 OFFSET ?",
                (offset,),
            ).fetchone()
        else:
            row = None

        return {
            "date": date_str,
            "puzzle": dict(row) if row else None,
            "totalInDb": total_in_db,
            "source": "sqlite",
        }
    finally:
        conn.close()


async def puzzles_daily_handler(_request: web.Request):
    return web.json_response(query_daily_puzzle())



SOCIAL_DB_PATH = os.path.join(BASE_DIR, "social.db")


def init_social_db():
    conn = sqlite3.connect(SOCIAL_DB_PATH)
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                tg_id INTEGER PRIMARY KEY,
                username TEXT DEFAULT '',
                first_name TEXT DEFAULT 'Player',
                photo_url TEXT DEFAULT '',
                elo INTEGER DEFAULT 800,
                last_seen TEXT DEFAULT ''
            )
            """
        )
        conn.execute("CREATE INDEX IF NOT EXISTS idx_users_username ON users(LOWER(username))")
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS friends (
                user_id INTEGER NOT NULL,
                friend_key TEXT NOT NULL,
                friend_tg_id INTEGER DEFAULT 0,
                friend_username TEXT DEFAULT '',
                friend_name TEXT DEFAULT '',
                friend_photo TEXT DEFAULT '',
                created_at TEXT DEFAULT '',
                PRIMARY KEY (user_id, friend_key)
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def _clean_username(raw: str) -> str:
    return raw.strip().lstrip("@").strip()


def upsert_user_record(tg_id: int, username: str, first_name: str, photo_url: str = "", elo: int = 800):
    if not tg_id:
        return
    uname = _clean_username(username)
    fname = (first_name or "Player")[:64]
    now_iso = datetime.now(timezone.utc).isoformat()
    conn = sqlite3.connect(SOCIAL_DB_PATH)
    try:
        conn.execute(
            """
            INSERT INTO users (tg_id, username, first_name, photo_url, elo, last_seen)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(tg_id) DO UPDATE SET
                username = CASE WHEN excluded.username != '' THEN excluded.username ELSE users.username END,
                first_name = excluded.first_name,
                photo_url = CASE WHEN excluded.photo_url != '' THEN excluded.photo_url ELSE users.photo_url END,
                elo = CASE WHEN excluded.elo != 800 THEN excluded.elo ELSE users.elo END,
                last_seen = excluded.last_seen
            """,
            (tg_id, uname, fname, photo_url, elo, now_iso),
        )
        if uname:
            conn.execute(
                """
                UPDATE friends
                SET friend_tg_id = ?, friend_name = ?,
                    friend_photo = CASE WHEN ? != '' THEN ? ELSE friend_photo END
                WHERE LOWER(friend_username) = LOWER(?)
                """,
                (tg_id, fname, photo_url, photo_url, uname),
            )
        conn.commit()
    finally:
        conn.close()


async def user_sync_handler(request: web.Request):
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"ok": False}, status=400)

    tg_id = int(data.get("tg_id") or 0)
    if not tg_id:
        return web.json_response({"ok": False, "error": "missing tg_id"}, status=400)

    username = _clean_username(str(data.get("username") or ""))
    first_name = str(data.get("first_name") or "Player")[:64]
    photo_url = str(data.get("photo_url") or "")
    elo = int(data.get("elo") or 800)
    now_iso = datetime.now(timezone.utc).isoformat()

    conn = sqlite3.connect(SOCIAL_DB_PATH)
    try:
        conn.execute(
            """
            INSERT INTO users (tg_id, username, first_name, photo_url, elo, last_seen)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(tg_id) DO UPDATE SET
                username = CASE WHEN excluded.username != '' THEN excluded.username ELSE users.username END,
                first_name = excluded.first_name,
                photo_url = CASE WHEN excluded.photo_url != '' THEN excluded.photo_url ELSE users.photo_url END,
                elo = excluded.elo,
                last_seen = excluded.last_seen
            """,
            (tg_id, username, first_name, photo_url, elo, now_iso),
        )
        # Also refresh any friend entries pointing to this username
        if username:
            conn.execute(
                """
                UPDATE friends
                SET friend_tg_id = ?, friend_name = ?,
                    friend_photo = CASE WHEN ? != '' THEN ? ELSE friend_photo END
                WHERE LOWER(friend_username) = LOWER(?)
                """,
                (tg_id, first_name, photo_url, photo_url, username),
            )
        conn.commit()
    finally:
        conn.close()

    return web.json_response({"ok": True})


async def friends_list_handler(request: web.Request):
    try:
        user_id = int(request.query.get("tg_id", "0"))
    except ValueError:
        user_id = 0

    if not user_id:
        return web.json_response({"friends": []})

    conn = sqlite3.connect(SOCIAL_DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        rows = conn.execute(
            """
            SELECT f.friend_key, f.friend_tg_id, f.friend_username, f.friend_name, f.friend_photo,
                   u.tg_id AS u_tg_id, u.first_name AS u_name, u.username AS u_username, u.photo_url AS u_photo, u.elo AS u_elo, u.last_seen AS u_seen
            FROM friends f
            LEFT JOIN users u
              ON (f.friend_tg_id > 0 AND u.tg_id = f.friend_tg_id)
              OR (f.friend_username != '' AND LOWER(u.username) = LOWER(f.friend_username))
            WHERE f.user_id = ?
            ORDER BY f.created_at DESC
            """,
            (user_id,),
        ).fetchall()

        out = []
        for r in rows:
            uname = r["u_username"] or r["friend_username"] or ""
            fname = r["u_name"] or r["friend_name"] or (f"@{uname}" if uname else "Do‘st")
            photo = r["u_photo"] or r["friend_photo"] or (f"https://t.me/i/userpic/320/{uname}.jpg" if uname else "")
            out.append({
                "key": r["friend_key"],
                "tg_id": r["u_tg_id"] or r["friend_tg_id"] or 0,
                "username": uname,
                "name": fname,
                "photo_url": photo,
                "elo": r["u_elo"] or 800,
                "last_seen": r["u_seen"] or "",
            })
        return web.json_response({"friends": out})
    finally:
        conn.close()


async def friends_add_handler(request: web.Request):
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"ok": False, "error": "invalid json"}, status=400)

    user_id = int(data.get("tg_id") or 0)
    raw_username = _clean_username(str(data.get("username") or ""))
    raw_name = str(data.get("name") or "").strip()
    sender_name = str(data.get("sender_name") or "Do‘stingiz").strip()

    if not user_id or (not raw_username and not raw_name):
        return web.json_response({"ok": False, "error": "Username yoki ism kiriting"}, status=400)

    conn = sqlite3.connect(SOCIAL_DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        found = None
        if raw_username:
            found = conn.execute(
                "SELECT * FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
                (raw_username,),
            ).fetchone()

        friend_tg_id = int(found["tg_id"]) if found else 0
        friend_username = (found["username"] if found and found["username"] else raw_username)
        friend_name = (found["first_name"] if found else (raw_name or f"@{raw_username}"))
        friend_photo = (
            found["photo_url"]
            if found and found["photo_url"]
            else (f"https://t.me/i/userpic/320/{friend_username}.jpg" if friend_username else "")
        )
        friend_key = f"u:{friend_username.lower()}" if friend_username else f"n:{friend_name.lower()}"
        now_iso = datetime.now(timezone.utc).isoformat()

        conn.execute(
            """
            INSERT OR REPLACE INTO friends
                (user_id, friend_key, friend_tg_id, friend_username, friend_name, friend_photo, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (user_id, friend_key, friend_tg_id, friend_username, friend_name, friend_photo, now_iso),
        )
        conn.commit()
    finally:
        conn.close()

    # If the target user already uses the bot, send them a Telegram notification
    if friend_tg_id and friend_tg_id != user_id:
        try:
            kb = InlineKeyboardMarkup(inline_keyboard=[[
                InlineKeyboardButton(
                    text="♟ Chess.uz ni ochish",
                    web_app=WebAppInfo(url=WEBAPP_URL),
                )
            ]])
            await bot.send_message(
                friend_tg_id,
                f"🤝 <b>{sender_name}</b> sizni Chess.uz do‘stlar ro‘yxatiga qo‘shdi!",
                reply_markup=kb,
                parse_mode="HTML",
            )
        except Exception:
            pass

    return web.json_response({
        "ok": True,
        "friend": {
            "key": friend_key,
            "tg_id": friend_tg_id,
            "username": friend_username,
            "name": friend_name,
            "photo_url": friend_photo,
            "elo": int(found["elo"]) if found else 800,
        },
    })


async def friends_remove_handler(request: web.Request):
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"ok": False}, status=400)

    user_id = int(data.get("tg_id") or 0)
    friend_key = str(data.get("key") or "")
    if not user_id or not friend_key:
        return web.json_response({"ok": False}, status=400)

    conn = sqlite3.connect(SOCIAL_DB_PATH)
    try:
        conn.execute(
            "DELETE FROM friends WHERE user_id = ? AND friend_key = ?",
            (user_id, friend_key),
        )
        conn.commit()
    finally:
        conn.close()
    return web.json_response({"ok": True})


async def friends_challenge_handler(request: web.Request):
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"ok": False, "notified": False, "reason": "bad_request"}, status=400)

    friend_tg_id = int(data.get("friend_tg_id") or 0)
    friend_username = _clean_username(str(data.get("friend_username") or ""))
    friend_name = str(data.get("friend_name") or "").strip()
    room_id = str(data.get("room_id") or "").strip()
    sender_name = str(data.get("sender_name") or "Do‘stingiz").strip()
    sender_username = _clean_username(str(data.get("sender_username") or ""))
    time_label = str(data.get("time_label") or "5 min").strip()
    time_group = str(data.get("time_group") or "").strip().capitalize()
    variant = str(data.get("variant") or "standard").strip()
    start_fen = str(data.get("start_fen") or "").strip()

    variant_label = (
        "Chess960 (Fischer)"
        if variant == "chess960"
        else "Balanced / Odds"
        if variant == "odds"
        else "Standard"
    )
    time_display = f"{time_label} ({time_group})" if time_group and time_group != "None" else time_label
    sender_tag = f"@{sender_username}" if sender_username else sender_name

    # Resolve friend_tg_id from social.db by username or first_name if not provided
    if not friend_tg_id:
        conn = sqlite3.connect(SOCIAL_DB_PATH)
        conn.row_factory = sqlite3.Row
        try:
            row = None
            if friend_username:
                row = conn.execute(
                    "SELECT tg_id FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
                    (friend_username,),
                ).fetchone()
            if not row and friend_name:
                row = conn.execute(
                    "SELECT tg_id FROM users WHERE LOWER(first_name) = LOWER(?) LIMIT 1",
                    (friend_name,),
                ).fetchone()
            if row:
                friend_tg_id = int(row["tg_id"])
        finally:
            conn.close()

    if room_id:
        room = ROOMS.setdefault(room_id, {"players": [], "moves": []})
        room["start_fen"] = start_fen
        room["variant"] = variant

    notified = False
    reason = "not_registered"
    if friend_tg_id and room_id:
        try:
            game_url = f"{WEBAPP_URL}/?room={room_id}"
            kb = InlineKeyboardMarkup(inline_keyboard=[[
                InlineKeyboardButton(
                    text="♟ Taklifni qabul qilish (O‘ynash)",
                    web_app=WebAppInfo(url=game_url),
                )
            ]])
            await bot.send_message(
                friend_tg_id,
                f"⚔️ <b>{sender_tag}</b> sizni shaxmat o‘yiniga taklif qilyapti!\n\n"
                f"⏱ <b>Vaqt:</b> {time_display}\n"
                f"♟ <b>O‘yin turi:</b> {variant_label}\n"
                f"🔑 <b>Xona kodi:</b> <code>{room_id}</code>\n\n"
                f"O‘yinga qo‘shilish uchun pastdagi tugmani bosing:",
                reply_markup=kb,
                parse_mode="HTML",
            )
            notified = True
            reason = "sent"
        except Exception as e:
            print(f"[challenge] send_message failed for {friend_tg_id}: {e}")
            notified = False
            reason = "dm_failed"

    return web.json_response({
        "ok": True,
        "notified": notified,
        "reason": reason,
        "time_display": time_display,
        "variant_label": variant_label,
    })


async def room_meta_post_handler(request: web.Request):
    try:
        data = await request.json()
    except Exception:
        return web.json_response({"ok": False}, status=400)
    room_id = str(data.get("room_id") or "").strip()
    start_fen = str(data.get("start_fen") or "").strip()
    variant = str(data.get("variant") or "standard").strip()
    if not room_id:
        return web.json_response({"ok": False}, status=400)
    room = ROOMS.setdefault(room_id, {"players": [], "moves": []})
    room["start_fen"] = start_fen
    room["variant"] = variant
    return web.json_response({"ok": True})


async def room_meta_get_handler(request: web.Request):
    room_id = request.match_info["room_id"]
    room = ROOMS.get(room_id)
    if not room:
        return web.json_response({"start_fen": "", "variant": "standard"})
    return web.json_response({
        "start_fen": room.get("start_fen", ""),
        "variant": room.get("variant", "standard"),
    })


async def puzzles_stats_handler(_request: web.Request):
    return web.json_response(query_puzzles_stats())


async def chess_ws_handler(request: web.Request):
    room_id = request.match_info["room_id"]
    tg_id = int(request.query.get("tg_id", 0))
    name = request.query.get("name", "Player")

    ws = web.WebSocketResponse(heartbeat=25)
    await ws.prepare(request)

    room = ROOMS.setdefault(room_id, {"players": [], "moves": []})

    if tg_id:
        for existing in list(room["players"]):
            if existing["tg_id"] == tg_id and existing["ws"] is not ws:
                room["players"].remove(existing)
                try:
                    await existing["ws"].close()
                except Exception:
                    pass

    active_colors = {p["color"] for p in room["players"]}
    if "w" not in active_colors:
        color = "w"
    elif "b" not in active_colors:
        color = "b"
    else:
        color = "spectator"

    player = {"ws": ws, "tg_id": tg_id, "name": name, "color": color}
    room["players"].append(player)

    players_info = [
        {"name": p["name"], "color": p["color"]}
        for p in room["players"]
        if p["color"] in ("w", "b")
    ]

    await ws.send_json({
        "type": "init",
        "color": color,
        "moves": room["moves"],
        "playersCount": len(players_info),
        "players": players_info,
    })

    if "w" in {p["color"] for p in room["players"]} and "b" in {p["color"] for p in room["players"]}:
        await broadcast(room, {
            "type": "start",
            "message": "Raqib ulandi! O‘yin boshlandi.",
            "players": players_info,
        })

    try:
        async for msg in ws:
            if msg.type == WSMsgType.TEXT:
                data = json.loads(msg.data)
                msg_type = data.get("type")

                if msg_type == "move":
                    move_payload = {
                        "type": "move",
                        "from": data["from"],
                        "to": data["to"],
                        "promotion": data.get("promotion", "q"),
                        "san": data.get("san"),
                    }
                    room["moves"].append(move_payload)
                    await broadcast(room, move_payload, exclude=ws)

                elif msg_type == "resign":
                    await broadcast(room, {"type": "resign", "color": color}, exclude=ws)

                elif msg_type == "draw_offer":
                    await broadcast(room, {
                        "type": "draw_offer",
                        "fromColor": color,
                        "fromName": name,
                    }, exclude=ws)

                elif msg_type == "draw_accept":
                    await broadcast(room, {"type": "draw_accept"}, exclude=ws)

                elif msg_type == "draw_decline":
                    await broadcast(room, {"type": "draw_decline"}, exclude=ws)

                elif msg_type == "rematch":
                    room["moves"] = []
                    await broadcast(room, {"type": "rematch"})

                elif msg_type == "game_over":
                    await send_game_summary_to_telegram(room, data)
    finally:
        if player in room["players"]:
            room["players"].remove(player)
        if not room["players"]:
            ROOMS.pop(room_id, None)

    return ws


async def broadcast(room: dict, payload: dict, exclude=None):
    for p in room["players"]:
        if p["ws"] is not exclude and not p["ws"].closed:
            try:
                await p["ws"].send_json(payload)
            except Exception:
                pass


async def send_game_summary_to_telegram(room: dict, data: dict):
    winner = data.get("winner", "Durang")
    white_acc = data.get("whiteAccuracy", "—")
    black_acc = data.get("blackAccuracy", "—")
    brilliants = data.get("brilliants", 0)
    greats = data.get("greats", 0)
    blunders = data.get("blunders", 0)

    text = (
        f"🏁 <b>O‘yin yakunlandi!</b>\n\n"
        f"🏆 Natija: <b>{winner}</b>\n"
        f"⬜ Oqlar aniqligi: <b>{white_acc}%</b>\n"
        f"⬛ Qoralar aniqligi: <b>{black_acc}%</b>\n"
        f"✨ Brilliant (!!): <b>{brilliants}</b> | ❗ Great (!): <b>{greats}</b> | ❌ Blunder (??): <b>{blunders}</b>"
    )

    sent_ids = set()
    for p in room["players"]:
        uid = p["tg_id"]
        if uid and uid not in sent_ids:
            sent_ids.add(uid)
            try:
                await bot.send_message(uid, text, parse_mode="HTML")
            except Exception:
                pass


async def main():
    global BOT_USERNAME
    puzzle_count = init_puzzles_db()
    init_social_db()
    print(f"🧩 SQLite Puzzles bazasi tayyor: {puzzle_count} ta masala")

    me = await bot.get_me()
    BOT_USERNAME = me.username or ""
    print(f"Bot aniqlandi: @{BOT_USERNAME}")

    app = web.Application()
    app.router.add_get("/health", health_handler)
    app.router.add_get("/api/config", config_handler)
    app.router.add_get("/api/puzzles", puzzles_handler)
    app.router.add_get("/api/puzzles/rush", puzzles_rush_handler)
    app.router.add_get("/api/puzzles/daily", puzzles_daily_handler)
    app.router.add_get("/api/puzzles/stats", puzzles_stats_handler)
    app.router.add_get("/api/learn/lesson", learn_lesson_handler)
    app.router.add_post("/api/users/sync", user_sync_handler)
    app.router.add_get("/api/friends", friends_list_handler)
    app.router.add_post("/api/friends/add", friends_add_handler)
    app.router.add_post("/api/friends/remove", friends_remove_handler)
    app.router.add_post("/api/friends/challenge", friends_challenge_handler)
    app.router.add_post("/api/room/meta", room_meta_post_handler)
    app.router.add_get("/api/room/{room_id}", room_meta_get_handler)
    app.router.add_get("/ws/{room_id}", chess_ws_handler)

    dist_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
    if os.path.isdir(dist_dir):
        async def index_handler(_request):
            return web.FileResponse(os.path.join(dist_dir, "index.html"))

        app.router.add_get("/", index_handler)
        app.router.add_static("/", dist_dir, show_index=False)

    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "0.0.0.0", PORT)
    await site.start()

    print(f"WebSocket server :{PORT} portda va Telegram bot ishga tushdi...")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())

