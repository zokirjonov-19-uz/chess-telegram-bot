import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Chess, Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { FALLBACK_PUZZLES, PuzzleItem } from '../data/fallbackPuzzles';
import { getPuzzleCoachGoal } from '../utils/coachCommentary';
import { useChessTheme } from '../utils/themeManager';
import { playSoundForMove, playSuccessSound, playWrongSound } from '../utils/chessSounds';
import {
  UserHomeProfile,
  getTodayLocalStr,
  isDailyPuzzleSolvedToday,
  markDailyPuzzleSolved,
} from '../utils/userProfile';

interface DailyOverlayState {
  statusSquare?: Square;
  statusKind?: 'correct' | 'wrong';
}

const DailyOverlayContext = createContext<DailyOverlayState>({});

const CustomDailySquare = React.forwardRef<HTMLDivElement, any>(
  ({ square, children, style }, ref) => {
    const ov = useContext(DailyOverlayContext);
    return (
      <div ref={ref} style={{ ...style, position: 'relative' }}>
        {children}
        {ov.statusSquare === square && ov.statusKind === 'correct' && (
          <div className="puzzle-sq-badge ok">✓</div>
        )}
        {ov.statusSquare === square && ov.statusKind === 'wrong' && (
          <div className="puzzle-sq-badge err">✕</div>
        )}
      </div>
    );
  }
);

function findKingSquare(chess: Chess, color: 'w' | 'b'): Square | undefined {
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell && cell.type === 'k' && cell.color === color) return cell.square;
    }
  }
  return undefined;
}

function pickFallbackDaily(dateStr: string): PuzzleItem {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  const midPool = FALLBACK_PUZZLES.filter((p) => p.rating >= 700 && p.rating <= 1800);
  const pool = midPool.length > 0 ? midPool : FALLBACK_PUZZLES;
  return pool[hash % pool.length];
}

interface DailyPuzzleViewProps {
  homeProfile: UserHomeProfile;
  onHomeProfileChange: (p: UserHomeProfile) => void;
  onBackHome: () => void;
  onOpenPuzzles: () => void;
  onAnalyzePgn: (pgn: string, title: string) => void;
}

export const DailyPuzzleView: React.FC<DailyPuzzleViewProps> = ({
  homeProfile,
  onHomeProfileChange,
  onBackHome,
  onOpenPuzzles,
  onAnalyzePgn,
}) => {
  const [dateStr, setDateStr] = useState<string>(() => getTodayLocalStr());
  const { darkSquareStyle, lightSquareStyle, customPieces } = useChessTheme();
  const [puzzle, setPuzzle] = useState<PuzzleItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [chess, setChess] = useState<Chess>(() => new Chess());
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [moveIndex, setMoveIndex] = useState<number>(0);
  const [lastMoveSq, setLastMoveSq] = useState<{ from: Square; to: Square } | null>(null);
  const [status, setStatus] = useState<'setup' | 'playing' | 'solved'>('setup');
  const [feedback, setFeedback] = useState<string>('Kunlik masala yuklanmoqda...');
  const [overlay, setOverlay] = useState<DailyOverlayState>({});

  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<{ to: Square; isCapture: boolean }[]>([]);
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [hintSquare, setHintSquare] = useState<Square | null>(null);
  const [hintArrow, setHintArrow] = useState<[Square, Square, string][]>([]);

  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms));
  }, []);

  const loadIntoBoard = useCallback(
    (item: PuzzleItem) => {
      clearTimers();
      const base = new Chess(item.fen);
      const moves = item.moves.trim().split(/\s+/);
      const setupUci = moves[0];
      const solverColor: 'w' | 'b' = base.turn() === 'w' ? 'b' : 'w';

      setChess(base);
      setPlayerColor(solverColor);
      setMoveIndex(0);
      setLastMoveSq(null);
      setStatus('setup');
      setOverlay({});
      setSelectedSq(null);
      setLegalTargets([]);
      setHintStep(0);
      setHintSquare(null);
      setHintArrow([]);
      setFeedback(getPuzzleCoachGoal(item, solverColor));

      if (setupUci && setupUci.length >= 4) {
        schedule(() => {
          const after = new Chess(item.fen);
          const from = setupUci.slice(0, 2) as Square;
          const to = setupUci.slice(2, 4) as Square;
          const promo = setupUci.length === 5 ? setupUci[4] : 'q';
          try {
            after.move({ from, to, promotion: promo });
            setChess(after);
            setLastMoveSq({ from, to });
            setMoveIndex(1);
            setStatus('playing');
          } catch {
            setStatus('playing');
          }
        }, 380);
      } else {
        setStatus('playing');
      }
    },
    [clearTimers, schedule]
  );

  useEffect(() => {
    let active = true;
    const today = getTodayLocalStr();
    fetch('/api/puzzles/daily')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        const d = data?.date || today;
        setDateStr(d);
        const item: PuzzleItem = data?.puzzle || pickFallbackDaily(d);
        setPuzzle(item);
        setLoading(false);
        loadIntoBoard(item);
      })
      .catch(() => {
        if (!active) return;
        const item = pickFallbackDaily(today);
        setDateStr(today);
        setPuzzle(item);
        setLoading(false);
        loadIntoBoard(item);
      });
    return () => {
      active = false;
      clearTimers();
    };
  }, [clearTimers, loadIntoBoard]);

  const currentMoves = useMemo(
    () => (puzzle ? puzzle.moves.trim().split(/\s+/) : []),
    [puzzle]
  );

  const handleSolved = useCallback(() => {
    setStatus('solved');
    setSelectedSq(null);
    setLegalTargets([]);
    setHintArrow([]);
    setHintSquare(null);
    const updated = markDailyPuzzleSolved(getTodayLocalStr());
    onHomeProfileChange(updated);
    setFeedback(`🎉 Ajoyib! Bugungi masala yechildi • 🔥 Seriya: ${updated.dailyPuzzleStreak} kun`);
  }, [onHomeProfileChange]);

  const tryMove = (from: Square, to: Square): boolean => {
    if (status !== 'playing' || !puzzle || chess.turn() !== playerColor) return false;
    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci) return false;

    const promo = expectedUci.length === 5 ? expectedUci[4] : 'q';
    const nextBoard = new Chess(chess.fen());
    let mv;
    try {
      mv = nextBoard.move({ from, to, promotion: promo });
    } catch {
      return false;
    }
    if (!mv) return false;

    const playedUci = from + to + (mv.promotion ?? '');
    const isExact =
      playedUci === expectedUci ||
      (expectedUci.length === 4 && from + to === expectedUci);
    const isAltMate = nextBoard.isCheckmate();

    if (isExact || isAltMate) {
      setChess(nextBoard);
      setLastMoveSq({ from, to });
      setOverlay({ statusSquare: to, statusKind: 'correct' });
      setSelectedSq(null);
      setLegalTargets([]);
      setHintStep(0);
      setHintSquare(null);
      setHintArrow([]);

      const nextIdx = moveIndex + 1;
      if (isAltMate || nextIdx >= currentMoves.length) {
        playSuccessSound();
        handleSolved();
      } else {
        playSoundForMove({ captured: mv.captured, san: mv.san, isCheck: nextBoard.inCheck() });
        setFeedback('To‘g‘ri yurish! Davom eting...');
        const replyUci = currentMoves[nextIdx];
        schedule(() => {
          const afterReply = new Chess(nextBoard.fen());
          const rFrom = replyUci.slice(0, 2) as Square;
          const rTo = replyUci.slice(2, 4) as Square;
          const rPromo = replyUci.length === 5 ? replyUci[4] : 'q';
          try {
            afterReply.move({ from: rFrom, to: rTo, promotion: rPromo });
            setChess(afterReply);
            setLastMoveSq({ from: rFrom, to: rTo });
            setOverlay({});
            setMoveIndex(nextIdx + 1);
          } catch {
            handleSolved();
          }
        }, 380);
      }
      return true;
    }

    playWrongSound();
    setOverlay({ statusSquare: to, statusKind: 'wrong' });
    setSelectedSq(null);
    setLegalTargets([]);
    setFeedback('❌ Noto‘g‘ri yurish — qayta urinib ko‘ring yoki Hint bosing');
    schedule(() => setOverlay({}), 650);
    return false;
  };

  const onSquareClick = (square: Square) => {
    if (status !== 'playing' || chess.turn() !== playerColor) {
      setSelectedSq(null);
      setLegalTargets([]);
      return;
    }
    if (selectedSq && legalTargets.some((t) => t.to === square)) {
      tryMove(selectedSq, square);
      return;
    }
    const piece = chess.get(square);
    if (piece && piece.color === playerColor) {
      setSelectedSq(square);
      const moves = chess.moves({ square, verbose: true });
      setLegalTargets(
        moves.map((m) => ({ to: m.to as Square, isCapture: Boolean(m.captured) }))
      );
    } else {
      setSelectedSq(null);
      setLegalTargets([]);
    }
  };

  const handleHint = () => {
    if (status !== 'playing') return;
    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci || expectedUci.length < 4) return;
    const from = expectedUci.slice(0, 2) as Square;
    const to = expectedUci.slice(2, 4) as Square;
    if (hintStep === 0) {
      setHintStep(1);
      setHintSquare(from);
      setFeedback(`💡 Maslahat: ${from.toUpperCase()} katagidagi figurani yuring`);
    } else {
      setHintStep(2);
      setHintSquare(from);
      setHintArrow([[from, to, 'rgba(131, 204, 82, 0.92)']]);
      setFeedback(`💡 Aniq yurish: ${from.toUpperCase()} → ${to.toUpperCase()}`);
    }
  };

  const handleShowSolution = () => {
    if (status !== 'playing') return;
    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci || expectedUci.length < 4) return;
    tryMove(expectedUci.slice(0, 2) as Square, expectedUci.slice(2, 4) as Square);
  };

  const handleAnalyze = () => {
    if (!puzzle) return;
    const sim = new Chess(puzzle.fen);
    for (const u of currentMoves) {
      try {
        sim.move({
          from: u.slice(0, 2) as Square,
          to: u.slice(2, 4) as Square,
          promotion: u.length === 5 ? u[4] : 'q',
        });
      } catch {
        break;
      }
    }
    onAnalyzePgn(sim.pgn(), `Kunlik masala • ${dateStr}`);
  };

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (lastMoveSq) {
      styles[lastMoveSq.from] = { backgroundColor: 'rgba(205, 210, 106, 0.52)' };
      styles[lastMoveSq.to] = { backgroundColor: 'rgba(205, 210, 106, 0.6)' };
    }
    if (hintSquare) {
      styles[hintSquare] = {
        backgroundColor: 'rgba(247, 198, 49, 0.72)',
        boxShadow: 'inset 0 0 0 3px #f7c631',
      };
    }
    if (selectedSq) {
      styles[selectedSq] = { backgroundColor: 'rgba(255, 235, 80, 0.65)' };
    }
    for (const t of legalTargets) {
      styles[t.to] = {
        ...styles[t.to],
        backgroundImage: t.isCapture
          ? 'radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.36) 60%, rgba(0, 0, 0, 0.36) 74%, transparent 76%)'
          : 'radial-gradient(circle, rgba(0, 0, 0, 0.28) 23%, transparent 25%)',
      };
    }
    if (chess.inCheck()) {
      const kSq = findKingSquare(chess, chess.turn());
      if (kSq) {
        styles[kSq] = {
          backgroundImage:
            'radial-gradient(circle, rgba(255, 45, 45, 0.96) 0%, rgba(215, 20, 20, 0.85) 56%, rgba(160, 0, 0, 0.45) 100%)',
        };
      }
    }
    return styles;
  }, [chess, lastMoveSq, hintSquare, selectedSq, legalTargets]);

  const boardSize = Math.min(364, window.innerWidth - 24);
  const solvedToday = isDailyPuzzleSolvedToday(homeProfile);

  return (
    <div className="play-container">
      <div className="puzzle-topbar glass-panel">
        <button className="puzzle-back-pill" onClick={onBackHome}>
          ← Bosh sahifa
        </button>
        <div className="puzzle-meta-pills">
          <span className="puzzle-elo-chip">📅 {dateStr}</span>
          <span className="puzzle-elo-chip own">
            🔥 {homeProfile.dailyPuzzleStreak}
          </span>
        </div>
      </div>

      <div className="coach-row">
        <div className="coach-avatar-img-wrap">
          <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
        </div>
        <div
          className={`coach-bubble cc-white-bubble ${
            status === 'solved' ? 'cc-bubble-ok' : ''
          }`}
        >
          <div className="coach-bubble-head">
            <span className="coach-move-title">
              {playerColor === 'w' ? 'Oqlar yuradi' : 'Qoralar yuradi'}
            </span>
            {puzzle && (
              <span className="coach-eval-pill pos">
                {puzzle.title} • {puzzle.rating}
              </span>
            )}
          </div>
          <div className="coach-text">
            {loading ? 'Yuklanmoqda...' : feedback}
          </div>
        </div>
      </div>

      <DailyOverlayContext.Provider value={overlay}>
        <div
          className="board-glass-frame"
          style={{ width: boardSize + 8, height: boardSize + 8 }}
        >
          <Chessboard
            boardWidth={boardSize}
            position={chess.fen()}
            boardOrientation={playerColor === 'b' ? 'black' : 'white'}
            arePiecesDraggable={status === 'playing'}
            onPieceDrop={tryMove}
            onSquareClick={onSquareClick}
            customDarkSquareStyle={darkSquareStyle}
            customLightSquareStyle={lightSquareStyle}
            customPieces={customPieces}
            customSquareStyles={customSquareStyles}
            customArrows={hintArrow}
            customSquare={CustomDailySquare as any}
          />
        </div>
      </DailyOverlayContext.Provider>

      <div className="puzzle-controls">
        {status === 'solved' ? (
          <>
            <button className="btn-primary big-green" onClick={onOpenPuzzles}>
              🧩 Ko‘proq masala yechish
            </button>
            <div className="bottom-btn-row" style={{ marginTop: 8 }}>
              <button className="btn-secondary" onClick={handleAnalyze}>
                🔍 Tahlil qilish
              </button>
              <button
                className="btn-secondary"
                onClick={() => puzzle && loadIntoBoard(puzzle)}
              >
                🔄 Qayta ishlash
              </button>
            </div>
          </>
        ) : (
          <div className="bottom-dock glass-panel cols-3">
            <button
              className="dock-btn"
              onClick={handleHint}
              disabled={status !== 'playing'}
            >
              <span>💡</span>
              <small>{hintStep === 0 ? 'Hint' : 'Strelka'}</small>
            </button>
            <button
              className="dock-btn"
              onClick={handleShowSolution}
              disabled={status !== 'playing'}
            >
              <span>👁</span>
              <small>Yechim</small>
            </button>
            <button
              className="dock-btn"
              onClick={() => puzzle && loadIntoBoard(puzzle)}
            >
              <span>🔄</span>
              <small>{solvedToday ? 'Qayta' : 'Boshidan'}</small>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

