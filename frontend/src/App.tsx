import React, { useCallback, useState } from 'react';
import { Chess, Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { useChessSocket, IncomingMove } from './hooks/useChessSocket';
import { GameReview } from './components/GameReview';

export default function App() {
  const [game, setGame] = useState(() => new Chess());
  const [mode, setMode] = useState<'play' | 'review'>('play');
  const [winnerText, setWinnerText] = useState('Durang');

  const handleOpponentMove = useCallback((move: IncomingMove) => {
    setGame((prev) => {
      const next = new Chess();
      next.loadPgn(prev.pgn());
      next.move({
        from: move.from as Square,
        to: move.to as Square,
        promotion: move.promotion || 'q',
      });
      return next;
    });
  }, []);

  const handleRematchReset = useCallback(() => {
    setGame(new Chess());
    setMode('play');
  }, []);

  const { myColor, status, sendMove, sendRematch, sendGameOver } = useChessSocket(
    handleOpponentMove,
    handleRematchReset
  );

  const onDrop = (sourceSquare: Square, targetSquare: Square) => {
    if (game.isGameOver()) return false;
    if (myColor !== 'spectator' && status === 'O‘yin boshlandi' && game.turn() !== myColor) {
      return false;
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
      sendMove(sourceSquare, targetSquare, move.san, 'q');

      if (next.isGameOver()) {
        if (next.isCheckmate()) {
          setWinnerText(next.turn() === 'w' ? 'Qoralar g‘alaba qozondi' : 'Oqlar g‘alaba qozondi');
        } else {
          setWinnerText('Durang');
        }
      }
      return true;
    } catch {
      return false;
    }
  };

  const boardSize = Math.min(368, window.innerWidth - 24);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <div className="topbar-title">♟ Chess Bot</div>
          <div className="topbar-sub">{status}</div>
        </div>
        <button
          className="mode-btn"
          onClick={() => setMode(mode === 'play' ? 'review' : 'play')}
          disabled={game.history().length === 0}
        >
          {mode === 'play' ? '📊 Tahlil (Review)' : '♟ Taxtaga qaytish'}
        </button>
      </header>

      {mode === 'play' ? (
        <div className="play-container">
          <div style={{ width: boardSize, height: boardSize }}>
            <Chessboard
              boardWidth={boardSize}
              position={game.fen()}
              boardOrientation={myColor === 'b' ? 'black' : 'white'}
              onPieceDrop={onDrop}
              customDarkSquareStyle={{ backgroundColor: '#769656' }}
              customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
            />
          </div>

          <div className="play-actions">
            {game.isGameOver() && (
              <div className="gameover-banner">🏁 O‘yin tugadi: {winnerText}</div>
            )}
            <button
              className="btn-primary"
              disabled={game.history().length === 0}
              onClick={() => setMode('review')}
            >
              🔍 O‘yinni tahlil qilish (Game Review)
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                handleRematchReset();
                sendRematch();
              }}
            >
              🔄 Yangi o‘yin
            </button>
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
            handleRematchReset();
            sendRematch();
          }}
        />
      )}
    </div>
  );
}
