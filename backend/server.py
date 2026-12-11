import asyncio
import json
import os
from typing import Dict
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

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

BOT_USERNAME = ""
ROOMS: Dict[str, dict] = {}


@dp.message(CommandStart())
async def cmd_start(message: types.Message):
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

    # Oddiy /start -> Bosh sahifa (Home Lobby) ochiladi, bo'sh xonaga kirmaydi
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
        "• 🤝 Do‘stingizni havola yoki xona kodi bilan taklif qiling\n"
        "• 📊 Har bir partiyani Chess.com uslubida tahlil qiling (Game Review)\n\n"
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
    me = await bot.get_me()
    BOT_USERNAME = me.username or ""
    print(f"Bot aniqlandi: @{BOT_USERNAME}")

    app = web.Application()
    app.router.add_get("/health", health_handler)
    app.router.add_get("/api/config", config_handler)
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

