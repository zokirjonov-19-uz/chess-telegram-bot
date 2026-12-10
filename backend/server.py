import asyncio
import json
import os
import uuid
from typing import Dict
from aiohttp import web, WSMsgType
from aiogram import Bot, Dispatcher, types
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN", "YOUR_BOT_TOKEN")
WEBAPP_URL = os.getenv("WEBAPP_URL", "https://sizning-domeningiz.uz").rstrip("/")
PORT = int(os.getenv("PORT", "8080"))

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

# Xonalar holati: { room_id: {"players": [{"ws": ws, "tg_id": int, "name": str, "color": "w"|"b"|"spectator"}], "moves": []} }
ROOMS: Dict[str, dict] = {}


# --- 1. TELEGRAM BOT BUYRUQLARI ---
@dp.message(CommandStart())
async def cmd_start(message: types.Message):
    args = message.text.split(maxsplit=1)
    room_id = args[1].strip() if len(args) > 1 and args[1].strip() else uuid.uuid4().hex[:8]
    game_url = f"{WEBAPP_URL}/?room={room_id}"

    kb = InlineKeyboardMarkup(inline_keyboard=[
        [
            InlineKeyboardButton(
                text="♟ O‘yinni boshlash (Web App)",
                web_app=WebAppInfo(url=game_url),
            )
        ],
        [
            InlineKeyboardButton(
                text="🤝 Do‘stni taklif qilish",
                switch_inline_query=f"Shaxmat o'ynaymizmi? Xona: {room_id}",
            )
        ],
    ])

    await message.answer(
        f"♟ <b>Chess Bot — Shaxmat xonasi tayyor!</b>\n"
        f"Xona kodi: <code>{room_id}</code>\n\n"
        f"O‘yinni boshlash uchun tugmani bosing yoki kodni do‘stingizga yuboring.",
        reply_markup=kb,
        parse_mode="HTML",
    )


# --- 2. MULTIPLAYER WEBSOCKET HANDLER ---
async def chess_ws_handler(request: web.Request):
    room_id = request.match_info["room_id"]
    tg_id = int(request.query.get("tg_id", 0))
    name = request.query.get("name", "Player")

    ws = web.WebSocketResponse(heartbeat=25)
    await ws.prepare(request)

    room = ROOMS.setdefault(room_id, {"players": [], "moves": []})

    active_colors = {p["color"] for p in room["players"]}
    if "w" not in active_colors:
        color = "w"
    elif "b" not in active_colors:
        color = "b"
    else:
        color = "spectator"

    player = {"ws": ws, "tg_id": tg_id, "name": name, "color": color}
    room["players"].append(player)

    await ws.send_json({
        "type": "init",
        "color": color,
        "moves": room["moves"],
        "playersCount": len(room["players"]),
    })

    if "w" in {p["color"] for p in room["players"]} and "b" in {p["color"] for p in room["players"]}:
        await broadcast(room, {
            "type": "start",
            "message": "Raqib ulandi! O‘yin boshlandi.",
            "players": [{"name": p["name"], "color": p["color"]} for p in room["players"] if p["color"] in ("w", "b")],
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


async def health_handler(_request: web.Request):
    return web.json_response({"status": "ok", "rooms": len(ROOMS)})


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


# --- 3. BOT VA WEB SERVERNI BIRGA ISHGA TUSHIRISH ---
async def main():
    app = web.Application()
    app.router.add_get("/health", health_handler)
    app.router.add_get("/ws/{room_id}", chess_ws_handler)

    # Agar frontend/dist mavjud bo'lsa, statik fayllarni ham to'g'ridan-to'g'ri uzatish mumkin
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
