# Chess.com uslubidagi Telegram Web App Shaxmat Boti

Ushbu arxivda tayyor **React + TypeScript (Frontend)**, **Stockfish WASM (MultiPV=2 tahlil)** va **Python `aiogram 3.x + aiohttp` (Backend + Multiplayer WebSocket)** kodlari jamlangan.

## Loyiha tuzilishi

```text
chess-telegram-webapp/
├── backend/
│   ├── server.py              # Telegram bot + WebSocket multiplayer server
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/stockfish/      # Stockfish single-threaded WASM fayllari shu yerga qo'yiladi
│   ├── src/
│   │   ├── engine/
│   │   │   ├── moveClassifier.ts   # Brilliant (!!), Great (!), Best, Blunder algoritmi
│   │   │   └── stockfishEngine.ts  # Web Worker MultiPV=2 wrapper
│   │   ├── hooks/
│   │   │   ├── useGameAnalyzer.ts  # To'liq PGN tahlili va Accuracy %
│   │   │   └── useChessSocket.ts   # Telegram SDK + WebSocket
│   │   ├── components/
│   │   │   ├── MoveBadge.tsx       # Figurka ustidagi emblema (!!, ★, ??)
│   │   │   ├── EvalBar.tsx         # Oq/Qora ustunlik shkalasi
│   │   │   └── GameReview.tsx      # Chess.com uslubidagi tahlil ekrani
│   │   ├── App.tsx
│   │   └── index.css
│   └── package.json
└── deploy/
    ├── nginx.conf.example
    └── chess-bot.service
```

## Ishga tushirish

### 1. Frontendni yig'ish
```bash
cd frontend
npm install
# Stockfish single-threaded .js va .wasm fayllarini public/stockfish/ ga joylashtiring
npm run build
```

### 2. Backendni ishga tushirish
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# .env ichiga BOT_TOKEN va WEBAPP_URL ni yozing
python server.py
```

### 3. Nginx va systemd (Serverda)
- `deploy/nginx.conf.example` dagi konfiguratsiyani `/etc/nginx/sites-available/chess-bot` ga ko‘chirib, domeningizni kiriting.
- `deploy/chess-bot.service` ni `/etc/systemd/system/` ga joylashtirib, `systemctl enable --now chess-bot` buyrug‘i bilan yoqing.
