import React, { useEffect, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Square } from 'chess.js';
import { useGameAnalyzer, AnalyzedMove } from '../hooks/useGameAnalyzer';
import { MoveBadge, BADGE_META } from './MoveBadge';
import { EvalBar, formatEvalScore } from './EvalBar';
import { RATING_ORDER } from '../engine/moveClassifier';

interface GameReviewProps {
  pgn: string;
  whiteName?: string;
  blackName?: string;
  onShareToChat?: (data: {
    whiteAccuracy: number;
    blackAccuracy: number;
    brilliants: number;
    greats: number;
    blunders: number;
  }) => void;
  onRematch?: () => void;
}

const EvalGraph: React.FC<{
  moves: AnalyzedMove[];
  onSelectStep: (idx: number) => void;
}> = ({ moves, onSelectStep }) => {
  if (moves.length === 0) return null;
  const w = 360;
  const h = 84;
  const maxIdx = Math.max(1, moves.length - 1);

  const points = moves.map((m, i) => {
    const x = (i / maxIdx) * w;
    const clamped = Math.max(-700, Math.min(700, m.evalWhiteCp));
    const norm = 0.5 - (clamped / 700) * 0.46;
    const y = norm * h;
    return { x, y, move: m, idx: i };
  });

  const whitePoly = [
    `0,${h}`,
    ...points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    `${w},${h}`,
  ].join(' ');

  return (
    <div className="eval-graph-card">
      <svg viewBox={`0 0 ${w} ${h}`} className="eval-graph-svg">
        <rect x="0" y="0" width={w} height={h} fill="#3c3a37" />
        <polygon points={whitePoly} fill="#f1f1f1" />
        <line
          x1="0"
          y1={h / 2}
          x2={w}
          y2={h / 2}
          stroke="rgba(128,128,128,0.55)"
          strokeDasharray="3,3"
          strokeWidth="1"
        />
        {points.map((p) => {
          const highlight =
            p.move.rating === 'brilliant' ||
            p.move.rating === 'great' ||
            p.move.rating === 'blunder' ||
            p.move.rating === 'mistake' ||
            p.move.rating === 'miss';
          if (!highlight) return null;
          return (
            <circle
              key={p.idx}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={BADGE_META[p.move.rating].bg}
              stroke="#1e1e1c"
              strokeWidth={1}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectStep(p.idx)}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const GameReview: React.FC<GameReviewProps> = ({
  pgn,
  whiteName = 'Siz (Oq)',
  blackName = 'Raqib (Qora)',
  onShareToChat,
  onRematch,
}) => {
  const { analyzePgn, isAnalyzing, progress, results, summary } = useGameAnalyzer();
  const [view, setView] = useState<'summary' | 'board'>('summary');
  const [step, setStep] = useState(0);
  const [showBestArrow, setShowBestArrow] = useState(true);

  useEffect(() => {
    if (pgn) {
      setView('summary');
      setStep(0);
      analyzePgn(pgn, 12);
    }
  }, [pgn, analyzePgn]);

  const currentMove = results[step];
  const boardSize = Math.min(368, window.innerWidth - 24);

  if (isAnalyzing || !summary) {
    return (
      <div className="review-container">
        <div className="card">
          <div className="card-title">🔍 GAME REVIEW — TAHLIL QILINMOQDA</div>
          <div className="progress-wrap">
            <div className="progress-label">
              Stockfish barcha yurishlarni tekshirmoqda... {progress}%
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'summary') {
    return (
      <div className="review-container">
        <EvalGraph
          moves={results}
          onSelectStep={(idx) => {
            setStep(idx);
            setView('board');
          }}
        />

        <div className="review-summary-card">
          <div className="summary-players-grid">
            <div className="summary-label-col">O‘yinchilar</div>
            <div className="summary-player-box">
              <div className="player-avatar white-av">♔</div>
              <div className="player-name">{whiteName}</div>
            </div>
            <div className="summary-player-box">
              <div className="player-avatar black-av">♚</div>
              <div className="player-name">{blackName}</div>
            </div>
          </div>

          <div className="summary-accuracy-grid">
            <div className="summary-label-col">Accuracy</div>
            <div className="acc-pill white-pill">{summary.whiteAccuracy}</div>
            <div className="acc-pill black-pill">{summary.blackAccuracy}</div>
          </div>

          <div className="summary-rows">
            {RATING_ORDER.map((r) => {
              const meta = BADGE_META[r];
              return (
                <div key={r} className="summary-row">
                  <div className="summary-row-label">{meta.label}</div>
                  <div
                    className="summary-row-count"
                    style={{
                      color: summary.whiteCounts[r] > 0 ? meta.bg : '#8a8884',
                    }}
                  >
                    {summary.whiteCounts[r]}
                  </div>
                  <div className="summary-row-icon">
                    <MoveBadge type={r} size={22} inline />
                  </div>
                  <div
                    className="summary-row-count"
                    style={{
                      color: summary.blackCounts[r] > 0 ? meta.bg : '#8a8884',
                    }}
                  >
                    {summary.blackCounts[r]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          className="btn-primary big-green"
          onClick={() => setView('board')}
        >
          ▶ Continue Review (Yurishma-yurish)
        </button>

        <div className="bottom-btn-row">
          {onShareToChat && (
            <button
              className="btn-secondary"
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
              📤 Chatga yuborish
            </button>
          )}
          {onRematch && (
            <button className="btn-secondary" onClick={onRematch}>
              🔄 Yangi o‘yin
            </button>
          )}
        </div>
      </div>
    );
  }

  const bestArrow: [Square, Square, string][] =
    showBestArrow &&
    currentMove &&
    currentMove.bestMoveUci.length >= 4 &&
    currentMove.rating !== 'best' &&
    currentMove.rating !== 'brilliant' &&
    currentMove.rating !== 'great' &&
    currentMove.rating !== 'book'
      ? [
          [
            currentMove.bestMoveUci.slice(0, 2) as Square,
            currentMove.bestMoveUci.slice(2, 4) as Square,
            currentMove.rating === 'blunder'
              ? 'rgba(202, 52, 49, 0.85)'
              : 'rgba(150, 188, 75, 0.88)',
          ],
        ]
      : [];

  const squareHighlight: Record<string, React.CSSProperties> = currentMove
    ? {
        [currentMove.from]: {
          backgroundColor: BADGE_META[currentMove.rating].squareTint,
        },
        [currentMove.to]: {
          backgroundColor: BADGE_META[currentMove.rating].squareTint,
        },
      }
    : {};

  return (
    <div className="review-container">
      {currentMove && (
        <>
          <div className="coach-row">
            <div className="coach-avatar">🧑‍🏫</div>
            <div className="coach-bubble">
              <div className="coach-bubble-head">
                <div className="coach-title-wrap">
                  <MoveBadge type={currentMove.rating} size={22} inline />
                  <span className="coach-move-title">
                    {currentMove.san} — {BADGE_META[currentMove.rating].label}
                  </span>
                </div>
                <span
                  className={`coach-eval-pill ${
                    currentMove.evalWhiteCp >= 0 ? 'pos' : 'neg'
                  }`}
                >
                  {formatEvalScore(currentMove.evalWhiteCp, currentMove.mateWhite)}
                </span>
              </div>
              <div className="coach-text">{currentMove.explanation}</div>
            </div>
          </div>

          <EvalBar
            evalWhiteCp={currentMove.evalWhiteCp}
            mateIn={currentMove.mateWhite}
            orientation="horizontal"
          />

          <div style={{ width: boardSize, height: boardSize }}>
            <Chessboard
              boardWidth={boardSize}
              position={currentMove.fenAfter}
              arePiecesDraggable={false}
              customDarkSquareStyle={{ backgroundColor: '#769656' }}
              customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
              customSquareStyles={squareHighlight}
              customArrows={bestArrow}
              customSquare={({ square, children, style }) => (
                <div style={{ ...style, position: 'relative' }}>
                  {children}
                  {currentMove.to === square && (
                    <MoveBadge type={currentMove.rating} size={22} />
                  )}
                </div>
              )}
            />
          </div>

          <div className="move-strip">
            {results.map((m, idx) => (
              <button
                key={idx}
                className={`move-pill ${idx === step ? 'active' : ''}`}
                onClick={() => setStep(idx)}
              >
                <span className="move-num">
                  {m.color === 'w' ? `${m.moveNumber}.` : ''}
                </span>
                <MoveBadge type={m.rating} size={16} inline />
                <span>{m.san}</span>
              </button>
            ))}
          </div>

          <div className="review-footer">
            <button
              className="footer-icon-btn"
              onClick={() => setView('summary')}
            >
              <span>📊</span>
              <small>Jadval</small>
            </button>
            <button
              className={`footer-icon-btn ${showBestArrow ? 'on' : ''}`}
              onClick={() => setShowBestArrow((v) => !v)}
            >
              <span>🎯</span>
              <small>Best</small>
            </button>
            <button
              className="footer-icon-btn"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <span>◀</span>
              <small>Orqaga</small>
            </button>
            <button
              className="btn-next-green"
              onClick={() =>
                step < results.length - 1
                  ? setStep((s) => s + 1)
                  : setView('summary')
              }
            >
              {step < results.length - 1 ? 'Next ▶' : 'Natija 📊'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
