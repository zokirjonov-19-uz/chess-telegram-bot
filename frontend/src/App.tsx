import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Chess, Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { useChessSocket, IncomingMove } from './hooks/useChessSocket';
import { GameReview } from './components/GameReview';
import { StockfishEngine, BotDifficulty } from './engine/stockfishEngine';

const DIFFICULTY_LABELS: { id: BotDifficulty; name: string; elo: string }[] = [
  { id: 'easy', name: 'Oson', elo: '600' },
  { id: 'medium', name: 'O‘rtacha', elo: '1100' },
  { id: 'hard', name: 'Qiyin', elo: '1600' },
  { id: 'master', name: 'Master', elo: '2400' },
];

function generateRoomCode(): string {
  return Math.random().toString(36).substring(2, 10);
}

export default function App() {
  const initialUrlRoom = new URLSearchParams(window.location.search).get('room');

  const [gameMode, setGameMode] = useState<'bot' | 'friend'>(
    initialUrlRoom ? 'friend' : 'bot'
  );
  const [roomId, setRoomId] = useState<string>(() => initialUrlRoom || generateRoomCode());

  // Bot sozlamalari
  const [botLevel, setBotLevel] = useState<BotDifficulty>('medium');
  const [playerBotColor, setPlayerBotColor] = useState<'w' | 'b'>('w');
  const [isBotThinking, setIsBotThinking] = useState(false);
  const botEngineRef = useRef<StockfishEngine | null>(null);

  const [game, setGame] = useState(() => new Chess());
  const [screen, setScreen] = useState<'play' | 'review'>('play');
  const [winnerText, setWinnerText] = useState('Durang');
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Bot engine ni tayyorlash
  useEffect(() => {
    botEngineRef.current = new StockfishEngine();
    return () => {
      botEngineRef.current?.terminate();
    };
  }, []);

  const updateGameOverText = (chessInstance: Chess) => {
    if (chessInstance.isCheckmate()) {
      setWinnerText(
        chessInstance.turn() === 'w' ? 'Qoralar g‘alaba qozondi' : 'Oqlar g‘alaba qozondi'
      );
    } else if (chessInstance.isDraw() || chessInstance.isStalemate()) {
      setWinnerText('Durang');
    }
  };

  // Bot yurishini bajarish
  useEffect(() => {
    if (gameMode !== 'bot' || screen !== 'play') return;
    if (game.isGameOver()) return;
    if (game.turn() === playerBotColor) return;

    let cancelled = false;
    setIsBotThinking(true);

    const makeBotMove = async () => {
      try {
        if (!botEngineRef.current) {
          botEngineRef.current = new StockfishEngine();
        }
        const currentFen = game.fen();
        const [bestUci] = await Promise.all([
          botEngineRef.current.getBotMove(currentFen, botLevel),
          new Promise((res) => setTimeout(res, 350)),
        ]);

        if (cancelled || !bestUci || bestUci.length < 4) return;

        setGame((prev) => {
          if (prev.fen() !== currentFen || prev.isGameOver()) return prev;
          const next = new Chess();
          next.loadPgn(prev.pgn());
          const move = next.move({
            from: bestUci.slice(0, 2) as Square,
            to: bestUci.slice(2, 4) as Square,
            promotion: bestUci.length === 5 ? bestUci[4] : 'q',
          });
          if (move) updateGameOverText(next);
          return next;
        });
      } finally {
        if (!cancelled) setIsBotThinking(false);
      }
    };

    makeBotMove();
    return () => {
      cancelled = true;
    };
  }, [game, gameMode, playerBotColor, botLevel, screen]);

  const handleInitMoves = useCallback((moves: IncomingMove[]) => {
    const synced = new Chess();
    for (const m of moves) {
      try {
        synced.move({
          from: m.from as Square,
          to: m.to as Square,
          promotion: m.promotion || 'q',
        });
      } catch {
        break;
      }
    }
    updateGameOverText(synced);
    setGame(synced);
  }, []);

  const handleOpponentMove = useCallback((move: IncomingMove) => {
    setGame((prev) => {
      const next = new Chess();
      next.loadPgn(prev.pgn());
      try {
        next.move({
          from: move.from as Square,
          to: move.to as Square,
          promotion: move.promotion || 'q',
        });
        updateGameOverText(next);
      } catch {
        return prev;
      }
      return next;
    });
  }, []);

  const handleResetBoard = useCallback(() => {
    setGame(new Chess());
    setScreen('play');
    setIsBotThinking(false);
  }, []);

  const {
    myColor,
    status: socketStatus,
    opponentJoined,
    botUsername,
    sendMove,
    sendRematch,
    sendGameOver,
  } = useChessSocket({
    roomId,
    enabled: gameMode === 'friend',
    onInitMoves: handleInitMoves,
    onOpponentMove: handleOpponentMove,
    onRematch: handleResetBoard,
  });

  const activeColor = gameMode === 'bot' ? playerBotColor : myColor;

  const onDrop = (sourceSquare: Square, targetSquare: Square) => {
    if (game.isGameOver() || isBotThinking) return false;

    if (gameMode === 'friend') {
      if (myColor === 'spectator') return false;
      if (game.turn() !== myColor) return false;
    } else {
      if (game.turn() !== playerBotColor) return false;
    }

    const next = new Chess();
    next.loadPgn(game.pgn());

    try {
      const move = next.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q',
      });
      if (!move) return false;

      setGame(next);
      updateGameOverText(next);

      if (gameMode === 'friend') {
        sendMove(sourceSquare, targetSquare, move.san, 'q');
      }
      return true;
    } catch {
      return false;
    }
  };

  const handleInviteFriend = () => {
    const inviteLink = botUsername
      ? `https://t.me/${botUsername}?start=${roomId}`
      : `${window.location.origin}/?room=${roomId}`;
    const shareText = '♟ Shaxmat o‘ynaymizmi? Xonaga qo‘shilish uchun havolani bosing:';
    const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(
      inviteLink
    )}&text=${encodeURIComponent(shareText)}`;

    const tg = window.Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(telegramShareUrl);
    } else {
      window.open(telegramShareUrl, '_blank');
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2500);
    }
  };

  const handleUndoBotMove = () => {
    if (gameMode !== 'bot' || isBotThinking || game.history().length === 0) return;
    const next = new Chess();
    next.loadPgn(game.pgn());
    next.undo();
    if (next.turn() !== playerBotColor && next.history().length > 0) {
      next.undo();
    }
    setGame(next);
  };

  const boardSize = Math.min(368, window.innerWidth - 24);
  const currentBotMeta = DIFFICULTY_LABELS.find((d) => d.id === botLevel)!;

  const headerSubtitle =
    gameMode === 'bot'
      ? isBotThinking
        ? `🤖 Bot (${currentBotMeta.name}) o‘ylamoqda...`
        : `🤖 Bot: ${currentBotMeta.name} (${currentBotMeta.elo})`
      : `${socketStatus} • Xona: ${roomId}`;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <div className="topbar-title">♟ Chess Bot</div>
          <div className="topbar-sub">{headerSubtitle}</div>
        </div>
        <button
          className="mode-btn"
          onClick={() => setScreen(screen === 'play' ? 'review' : 'play')}
          disabled={game.history().length === 0}
        >
          {screen === 'play' ? '📊 Tahlil' : '♟ Taxta'}
        </button>
      </header>

      {screen === 'play' ? (
        <div className="play-container">
          {/* Rejim tanlash: Bot yoki Do'st */}
          <div className="segment-tabs">
            <button
              className={`segment-btn ${gameMode === 'bot' ? 'active' : ''}`}
              onClick={() => {
                setGameMode('bot');
                handleResetBoard();
              }}
            >
              🤖 Bot bilan
            </button>
            <button
              className={`segment-btn ${gameMode === 'friend' ? 'active' : ''}`}
              onClick={() => {
                if (!initialUrlRoom) {
                  setRoomId(generateRoomCode());
                }
                setGameMode('friend');
                handleResetBoard();
              }}
            >
              🤝 Do‘st bilan
            </button>
          </div>

          {/* Bot darajalari va rang tanlash paneli */}
          {gameMode === 'bot' && (
            <div className="bot-panel">
              <div className="level-grid">
                {DIFFICULTY_LABELS.map((lvl) => (
                  <button
                    key={lvl.id}
                    className={`level-pill ${botLevel === lvl.id ? 'active' : ''}`}
                    onClick={() => {
                      setBotLevel(lvl.id);
                      handleResetBoard();
                    }}
                  >
                    <span>{lvl.name}</span>
                    <small>{lvl.elo}</small>
                  </button>
                ))}
              </div>
              <div className="color-row">
                <span>Sizning rangingiz:</span>
                <div className="color-btns">
                  <button
                    className={playerBotColor === 'w' ? 'active' : ''}
                    onClick={() => {
                      setPlayerBotColor('w');
                      handleResetBoard();
                    }}
                  >
                    ⬜ Oq
                  </button>
                  <button
                    className={playerBotColor === 'b' ? 'active' : ''}
                    onClick={() => {
                      setPlayerBotColor('b');
                      handleResetBoard();
                    }}
                  >
                    ⬛ Qora
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Do'st bilan rejimda taklif qilish paneli */}
          {gameMode === 'friend' && (
            <div className="invite-banner">
              <div className="invite-info">
                <span>
                  {opponentJoined
                    ? '✅ Do‘stingiz xonaga qo‘shildi!'
                    : `⏳ Xona kodi: ${roomId}`}
                </span>
                <small>
                  Siz: {myColor === 'w' ? '⬜ Oqlar' : myColor === 'b' ? '⬛ Qoralar' : '👀 Tomoshabin'}
                </small>
              </div>
              <button className="btn-invite" onClick={handleInviteFriend}>
                {copiedNotice ? '✅ Havola nusxalandi!' : '🤝 Do‘stni taklif qilish'}
              </button>
            </div>
          )}

          {/* Shaxmat taxtasi */}
          <div style={{ width: boardSize, height: boardSize }}>
            <Chessboard
              boardWidth={boardSize}
              position={game.fen()}
              boardOrientation={activeColor === 'b' ? 'black' : 'white'}
              onPieceDrop={onDrop}
              customDarkSquareStyle={{ backgroundColor: '#769656' }}
              customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
            />
          </div>

          {/* Pastki boshqaruv tugmalari */}
          <div className="play-actions">
            {game.isGameOver() && (
              <div className="gameover-banner">🏁 O‘yin tugadi: {winnerText}</div>
            )}

            <button
              className="btn-primary"
              disabled={game.history().length === 0}
              onClick={() => setScreen('review')}
            >
              🔍 O‘yinni tahlil qilish (Game Review)
            </button>

            <div className="bottom-btn-row">
              {gameMode === 'bot' && (
                <button
                  className="btn-secondary"
                  disabled={game.history().length === 0 || isBotThinking}
                  onClick={handleUndoBotMove}
                >
                  ↩ Orqaga
                </button>
              )}
              <button
                className="btn-secondary"
                onClick={() => {
                  handleResetBoard();
                  if (gameMode === 'friend') sendRematch();
                }}
              >
                🔄 Yangi o‘yin
              </button>
            </div>
          </div>
        </div>
      ) : (
        <GameReview
          pgn={game.pgn()}
          onShareToChat={(data) => {
            sendGameOver({ winner: winnerText, ...data });
            alert('Natija Telegram chatga yuborildi!');
          }}
          onRematch={() => {
            handleResetBoard();
            if (gameMode === 'friend') sendRematch();
          }}
        />
      )}
    </div>
  );
}
