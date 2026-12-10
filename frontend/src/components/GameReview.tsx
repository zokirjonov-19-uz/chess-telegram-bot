import React, { useEffect, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Square } from 'chess.js';
import { useGameAnalyzer } from '../hooks/useGameAnalyzer';
import { MoveBadge, BADGE_META } from './MoveBadge';
import { EvalBar } from './EvalBar';

interface GameReviewProps {
  pgn: string;
  onShareToChat?: (data: {
    whiteAccuracy: number;
    blackAccuracy: number;
    brilliants: number;
    greats: number;
    blunders: number;
  }) => void;
  onRematch?: () => void;
}

export const GameReview: React.FC<GameReviewProps> = ({
  pgn,
  onShareToChat,
  onRematch,
}) => {
  const { analyzePgn, isAnalyzing, progress, results, summary } = useGameAnalyzer();
  const [step, setStep] = useState(0);
  const [showBestArrow, setShowBestArrow] = useState(true);

  useEffect(() => {
    if (pgn) {
      analyzePgn(pgn, 13);
    }
  }, [pgn, analyzePgn]);

  const currentMove = results[step];
  const boardSize = Math.min(340, window.innerWidth - 60);

  const bestArrow =
    showBestArrow &&
    currentMove &&
    currentMove.bestMoveUci.length >= 4 &&
    currentMove.rating !== 'best' &&
    currentMove.rating !== 'brilliant' &&
    currentMove.rating !== 'great'
      ? [
          [
            currentMove.bestMoveUci.slice(0, 2) as Square,
            currentMove.bestMoveUci.slice(2, 4) as Square,
            'rgba(150, 188, 75, 0.85)',
          ] as [Square, Square, string],
        ]
      : [];

  return (
    <div className="review-container">
      {/* Header Card: Accuracy & Counts */}
      <div className="card">
        <div className="card-title">🏆 GAME REVIEW</div>

        {isAnalyzing || !summary ? (
          <div className="progress-wrap">
            <div className="progress-label">Stockfish tahlil qilmoqda... {progress}%</div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <>
            <div className="acc-row">
              <span>⬛ Qoralar — {summary.blackAccuracy}% Accuracy</span>
              <div className="acc-track">
                <div
                  className="acc-fill gray"
                  style={{ width: `${summary.blackAccuracy}%` }}
                />
              </div>
            </div>
            <div className="acc-row">
              <span>⬜ Oqlar — {summary.whiteAccuracy}% Accuracy</span>
              <div className="acc-track">
                <div
                  className="acc-fill green"
                  style={{ width: `${summary.whiteAccuracy}%` }}
                />
              </div>
            </div>

            <div className="badge-stats">
              <span style={{ color: '#1baca6' }}>!! {summary.counts.brilliant} Brilliant</span>
              <span style={{ color: '#5c8bb0' }}>! {summary.counts.great} Great</span>
              <span style={{ color: '#96bc4b' }}>★ {summary.counts.best} Best</span>
              <span style={{ color: '#f7c631' }}>?! {summary.counts.inaccuracy} Inacc</span>
              <span style={{ color: '#ca3431' }}>?? {summary.counts.blunder} Blunder</span>
            </div>
          </>
        )}
      </div>

      {/* Board + EvalBar */}
      {currentMove && (
        <>
          <div className="board-row">
            <EvalBar
              evalWhiteCp={currentMove.evalWhiteCp}
              mateIn={currentMove.mateWhite}
              height={boardSize}
            />
            <div style={{ width: boardSize, height: boardSize }}>
              <Chessboard
                boardWidth={boardSize}
                position={currentMove.fenAfter}
                arePiecesDraggable={false}
                customDarkSquareStyle={{ backgroundColor: '#769656' }}
                customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
                customArrows={bestArrow}
                customSquare={({ square, children, style }) => (
                  <div style={{ ...style, position: 'relative' }}>
                    {children}
                    {currentMove.to === square && (
                      <MoveBadge type={currentMove.rating} />
                    )}
                  </div>
                )}
              />
            </div>
          </div>

          {/* Commentary Card */}
          <div className="card commentary-card">
            <div
              className="move-headline"
              style={{ color: BADGE_META[currentMove.rating].bg }}
            >
              {currentMove.moveNumber}
              {currentMove.color === 'w' ? '.' : '...'} {currentMove.san}{' '}
              {BADGE_META[currentMove.rating].symbol} — {BADGE_META[currentMove.rating].label}
            </div>
            <p className="move-desc">{BADGE_META[currentMove.rating].desc}</p>
            <div className="move-eval-meta">
              Evaluation: {(currentMove.evalWhiteCp / 100).toFixed(1)} • Aniqlik:{' '}
              {currentMove.accuracy}%
            </div>
          </div>

          {/* Playback Controls */}
          <div className="controls-row">
            <button onClick={() => setStep(0)}>⏮</button>
            <button onClick={() => setStep((s) => Math.max(0, s - 1))}>◀</button>
            <button onClick={() => setStep((s) => Math.min(results.length - 1, s + 1))}>
              ▶
            </button>
            <button onClick={() => setStep(results.length - 1)}>⏭</button>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showBestArrow}
                onChange={(e) => setShowBestArrow(e.target.checked)}
              />
              Strelka
            </label>
          </div>

          {/* Move Strip */}
          <div className="move-strip">
            {results.map((m, idx) => (
              <button
                key={idx}
                className={`move-pill ${idx === step ? 'active' : ''}`}
                onClick={() => setStep(idx)}
              >
                {m.moveNumber}
                {m.color === 'w' ? '.' : '...'} {m.san}{' '}
                <span style={{ color: BADGE_META[m.rating].bg, fontWeight: 800 }}>
                  {BADGE_META[m.rating].symbol}
                </span>
              </button>
            ))}
          </div>

          {/* Actions */}
          {summary && onShareToChat && (
            <button
              className="btn-primary"
              onClick={() =>
                onShareToChat({
                  whiteAccuracy: summary.whiteAccuracy,
                  blackAccuracy: summary.blackAccuracy,
                  brilliants: summary.counts.brilliant,
                  greats: summary.counts.great,
                  blunders: summary.counts.blunder,
                })
              }
            >
              📤 Natijani Telegram chatga yuborish
            </button>
          )}
          {onRematch && (
            <button className="btn-secondary" onClick={onRematch}>
              🔄 Qayta o‘ynash (Rematch)
            </button>
          )}
        </>
      )}
    </div>
  );
};
