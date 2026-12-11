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
import {
  ELO_TIERS,
  EloTier,
  PUZZLE_THEMES,
  PuzzleItem,
  PuzzleThemeFilter,
  getFallbackPuzzles,
  getFallbackRushPuzzles,
} from '../data/fallbackPuzzles';
import {
  PuzzleProfile,
  calculateNewElo,
  loadPuzzleProfile,
  savePuzzleProfile,
} from '../utils/puzzleStorage';

type PuzzlePlayMode = 'lobby' | 'rated' | 'tier' | 'rush';
type RushVariant = '3min' | '5min' | 'survival';

const ALL_ELO_TIER: EloTier = {
  id: 'all_elo',
  label: '200–2600',
  name: 'Barcha ELO',
  desc: 'Barcha darajalar bo‘yicha',
  minElo: 200,
  maxElo: 3000,
  color: '#38bdf8',
  icon: '🌐',
};

interface PuzzleOverlayState {
  statusSquare?: Square;
  statusKind?: 'correct' | 'wrong';
}

const PuzzleOverlayContext = createContext<PuzzleOverlayState>({});

const CustomPuzzleSquare = React.forwardRef<HTMLDivElement, any>(
  ({ square, children, style }, ref) => {
    const overlay = useContext(PuzzleOverlayContext);
    return (
      <div ref={ref} style={{ ...style, position: 'relative' }}>
        {children}
        {overlay.statusSquare === square && overlay.statusKind === 'correct' && (
          <div className="puzzle-sq-badge ok">✓</div>
        )}
        {overlay.statusSquare === square && overlay.statusKind === 'wrong' && (
          <div className="puzzle-sq-badge err">✕</div>
        )}
      </div>
    );
  }
);

function findKingSquare(chess: Chess, color: 'w' | 'b'): Square | undefined {
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell && cell.type === 'k' && cell.color === color) {
        return cell.square;
      }
    }
  }
  return undefined;
}

function formatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

interface PuzzlesViewProps {
  onProfileChange?: (profile: PuzzleProfile) => void;
  onAnalyzePgn?: (pgn: string, title: string) => void;
}

export const PuzzlesView: React.FC<PuzzlesViewProps> = ({
  onProfileChange,
  onAnalyzePgn,
}) => {
  const [profile, setProfile] = useState<PuzzleProfile>(() => loadPuzzleProfile());
  const [mode, setMode] = useState<PuzzlePlayMode>('lobby');
  const [selectedTier, setSelectedTier] = useState<EloTier>(ELO_TIERS[1]);
  const [selectedTheme, setSelectedTheme] = useState<PuzzleThemeFilter>(PUZZLE_THEMES[0]);
  const [rushVariant, setRushVariant] = useState<RushVariant>('3min');

  const [dbStats, setDbStats] = useState<{
    total: number;
    source: string;
    themes: Record<string, number>;
  }>({
    total: 45,
    source: 'fallback',
    themes: {},
  });

  const [queue, setQueue] = useState<PuzzleItem[]>([]);
  const [queueIdx, setQueueIdx] = useState<number>(0);
  const [loadingQueue, setLoadingQueue] = useState<boolean>(false);

  const [chess, setChess] = useState<Chess>(() => new Chess());
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [moveIndex, setMoveIndex] = useState<number>(0);
  const [lastMoveSq, setLastMoveSq] = useState<{ from: Square; to: Square } | null>(null);
  const [puzzleState, setPuzzleState] = useState<'setup' | 'playing' | 'solved' | 'failed'>('setup');
  const [madeMistakeOnCurrent, setMadeMistakeOnCurrent] = useState<boolean>(false);
  const [eloDeltaBanner, setEloDeltaBanner] = useState<number | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const [overlay, setOverlay] = useState<PuzzleOverlayState>({});

  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<{ to: Square; isCapture: boolean }[]>([]);
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [hintSquare, setHintSquare] = useState<Square | null>(null);
  const [hintArrow, setHintArrow] = useState<[Square, Square, string][]>([]);

  const [rushScore, setRushScore] = useState<number>(0);
  const [rushStrikes, setRushStrikes] = useState<number>(0);
  const [rushTimeLeft, setRushTimeLeft] = useState<number>(180);
  const [rushEnded, setRushEnded] = useState<boolean>(false);
  const [rushHistory, setRushHistory] = useState<('ok' | 'err')[]>([]);
  const [rushNewRecord, setRushNewRecord] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    for (const t of timersRef.current) {
      window.clearTimeout(t);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    fetch('/api/puzzles/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.total === 'number' && data.total > 0) {
          setDbStats({
            total: data.total,
            source: data.source || 'sqlite',
            themes: data.themes || {},
          });
        }
      })
      .catch(() => {});
    return () => clearScheduled();
  }, [clearScheduled]);

  const updateProfile = useCallback(
    (updater: (prev: PuzzleProfile) => PuzzleProfile) => {
      setProfile((prev) => {
        const next = savePuzzleProfile(updater(prev));
        onProfileChange?.(next);
        return next;
      });
    },
    [onProfileChange]
  );

  const currentPuzzle = queue[queueIdx] || null;
  const currentMoves = useMemo(
    () => (currentPuzzle ? currentPuzzle.moves.trim().split(/\s+/) : []),
    [currentPuzzle]
  );

  const loadPuzzleIntoBoard = useCallback(
    (item: PuzzleItem) => {
      clearScheduled();
      const base = new Chess(item.fen);
      const moves = item.moves.trim().split(/\s+/);
      const setupUci = moves[0];
      const solverColor: 'w' | 'b' = base.turn() === 'w' ? 'b' : 'w';

      setChess(base);
      setPlayerColor(solverColor);
      setMoveIndex(0);
      setLastMoveSq(null);
      setPuzzleState('setup');
      setMadeMistakeOnCurrent(false);
      setEloDeltaBanner(null);
      setOverlay({});
      setSelectedSq(null);
      setLegalTargets([]);
      setHintStep(0);
      setHintSquare(null);
      setHintArrow([]);
      setFeedbackMsg(
        solverColor === 'w'
          ? '⬜ Oqlar uchun eng kuchli yurishni toping'
          : '⬛ Qoralar uchun eng kuchli yurishni toping'
      );

      if (setupUci && setupUci.length >= 4) {
        schedule(() => {
          const afterSetup = new Chess(item.fen);
          const from = setupUci.slice(0, 2) as Square;
          const to = setupUci.slice(2, 4) as Square;
          const promo = setupUci.length === 5 ? setupUci[4] : 'q';
          try {
            afterSetup.move({ from, to, promotion: promo });
            setChess(afterSetup);
            setLastMoveSq({ from, to });
            setMoveIndex(1);
            setPuzzleState('playing');
          } catch {
            setPuzzleState('playing');
          }
        }, 360);
      } else {
        setPuzzleState('playing');
      }
    },
    [clearScheduled, schedule]
  );

  useEffect(() => {
    if (mode !== 'lobby' && queue[queueIdx] && !rushEnded) {
      loadPuzzleIntoBoard(queue[queueIdx]);
    }
  }, [mode, queue, queueIdx, rushEnded, loadPuzzleIntoBoard]);

  const finishRushRun = useCallback(
    (finalScore: number) => {
      clearScheduled();
      setRushEnded(true);
      let isNewBest = false;
      updateProfile((prev) => {
        const next = { ...prev };
        if (rushVariant === '3min' && finalScore > prev.bestRush3) {
          next.bestRush3 = finalScore;
          isNewBest = true;
        } else if (rushVariant === '5min' && finalScore > prev.bestRush5) {
          next.bestRush5 = finalScore;
          isNewBest = true;
        } else if (rushVariant === 'survival' && finalScore > prev.bestSurvival) {
          next.bestSurvival = finalScore;
          isNewBest = true;
        }
        return next;
      });
      setRushNewRecord(isNewBest);
    },
    [clearScheduled, rushVariant, updateProfile]
  );

  useEffect(() => {
    if (mode !== 'rush' || rushEnded || rushVariant === 'survival') return;
    if (rushTimeLeft <= 0) {
      finishRushRun(rushScore);
      return;
    }
    const id = window.setInterval(() => {
      setRushTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, rushEnded, rushVariant, rushTimeLeft, rushScore, finishRushRun]);

  const fetchPuzzleBatch = useCallback(
    async (
      minElo: number,
      maxElo: number,
      excludeIds: string[],
      themeTags: string[] = []
    ): Promise<PuzzleItem[]> => {
      try {
        const excludeParam = encodeURIComponent(excludeIds.slice(-80).join(','));
        const themesParam = encodeURIComponent(themeTags.join(','));
        const res = await fetch(
          `/api/puzzles?min_elo=${minElo}&max_elo=${maxElo}&limit=15&exclude=${excludeParam}&themes=${themesParam}`
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.puzzles) && data.puzzles.length > 0) {
            if (typeof data.totalInDb === 'number') {
              setDbStats((prev) => ({
                ...prev,
                total: data.totalInDb,
                source: 'sqlite',
              }));
            }
            return data.puzzles;
          }
        }
      } catch {
        // Fallback below
      }
      return getFallbackPuzzles(minElo, maxElo, excludeIds, themeTags);
    },
    []
  );

  const startRatedMode = async () => {
    setLoadingQueue(true);
    setRushEnded(false);
    const minElo = Math.max(200, profile.elo - 160);
    const maxElo = Math.min(3000, profile.elo + 160);
    const batch = await fetchPuzzleBatch(minElo, maxElo, profile.solvedIds, []);
    setQueue(batch);
    setQueueIdx(0);
    setMode('rated');
    setLoadingQueue(false);
  };

  const startTierMode = async (tier: EloTier) => {
    setLoadingQueue(true);
    setRushEnded(false);
    setSelectedTier(tier);
    const batch = await fetchPuzzleBatch(
      tier.minElo,
      tier.maxElo,
      profile.solvedIds,
      selectedTheme.tags
    );
    setQueue(batch);
    setQueueIdx(0);
    setMode('tier');
    setLoadingQueue(false);
  };

  const startRushMode = async (variant: RushVariant) => {
    setLoadingQueue(true);
    setRushVariant(variant);
    setRushScore(0);
    setRushStrikes(0);
    setRushHistory([]);
    setRushEnded(false);
    setRushNewRecord(false);
    setRushTimeLeft(variant === '3min' ? 180 : variant === '5min' ? 300 : 0);

    let batch: PuzzleItem[] = [];
    try {
      const res = await fetch('/api/puzzles/rush?limit=35');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.puzzles) && data.puzzles.length > 0) {
          batch = data.puzzles;
        }
      }
    } catch {
      // fallback
    }
    if (batch.length === 0) {
      batch = getFallbackRushPuzzles();
    }
    setQueue(batch);
    setQueueIdx(0);
    setMode('rush');
    setLoadingQueue(false);
  };

  const advanceToNextPuzzle = async () => {
    if (queueIdx + 1 < queue.length) {
      setQueueIdx((i) => i + 1);
      return;
    }
    setLoadingQueue(true);
    if (mode === 'rated') {
      const minElo = Math.max(200, profile.elo - 160);
      const maxElo = Math.min(3000, profile.elo + 160);
      const batch = await fetchPuzzleBatch(minElo, maxElo, profile.solvedIds, []);
      setQueue(batch);
      setQueueIdx(0);
    } else if (mode === 'tier') {
      const batch = await fetchPuzzleBatch(
        selectedTier.minElo,
        selectedTier.maxElo,
        profile.solvedIds,
        selectedTheme.tags
      );
      setQueue(batch);
      setQueueIdx(0);
    } else if (mode === 'rush') {
      const batch = await fetchPuzzleBatch(1800, 3000, [], []);
      setQueue(batch);
      setQueueIdx(0);
    }
    setLoadingQueue(false);
  };

  const handlePuzzleSolved = (item: PuzzleItem) => {
    setPuzzleState('solved');
    setSelectedSq(null);
    setLegalTargets([]);
    setHintArrow([]);
    setHintSquare(null);

    if (mode === 'rush') {
      const nextScore = rushScore + 1;
      setRushScore(nextScore);
      setRushHistory((prev) => [...prev, 'ok']);
      setFeedbackMsg(`🔥 +1 Ball! (${item.rating} ELO)`);
      schedule(() => {
        advanceToNextPuzzle();
      }, 480);
      return;
    }

    const cleanSolve = !madeMistakeOnCurrent;
    let delta: number | null = null;

    updateProfile((prev) => {
      const solvedIds = prev.solvedIds.includes(item.id)
        ? prev.solvedIds
        : [...prev.solvedIds, item.id];

      if (mode === 'rated') {
        const res = calculateNewElo(prev.elo, item.rating, cleanSolve);
        delta = cleanSolve ? res.delta : 0;
        const nextStreak = cleanSolve ? prev.streak + 1 : 0;
        return {
          ...prev,
          elo: cleanSolve ? res.newElo : prev.elo,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          solvedCount: prev.solvedCount + 1,
          solvedIds,
        };
      }

      const nextStreak = cleanSolve ? prev.streak + 1 : 0;
      return {
        ...prev,
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        solvedCount: prev.solvedCount + 1,
        solvedIds,
      };
    });

    if (delta !== null && delta > 0) {
      setEloDeltaBanner(delta);
    }
    setFeedbackMsg(
      cleanSolve
        ? `🎉 Ajoyib! Masala yechildi (${item.title})`
        : `✅ Yechim topildi! Keyingi masalaga o‘ting.`
    );
  };

  const tryPlayerMove = (from: Square, to: Square): boolean => {
    if (puzzleState !== 'playing' || !currentPuzzle || rushEnded) return false;
    if (chess.turn() !== playerColor) return false;

    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci) return false;

    const expectedPromo = expectedUci.length === 5 ? expectedUci[4] : 'q';
    const testBoard = new Chess(chess.fen());

    let moveObj;
    try {
      moveObj = testBoard.move({ from, to, promotion: expectedPromo });
    } catch {
      return false;
    }
    if (!moveObj) return false;

    const playedUci = from + to + (moveObj.promotion ?? '');
    const isExactMatch =
      playedUci === expectedUci ||
      (expectedUci.length === 4 && from + to === expectedUci);
    const isAltMate = testBoard.isCheckmate();

    if (isExactMatch || isAltMate) {
      setChess(testBoard);
      setLastMoveSq({ from, to });
      setOverlay({ statusSquare: to, statusKind: 'correct' });
      setSelectedSq(null);
      setLegalTargets([]);
      setHintStep(0);
      setHintSquare(null);
      setHintArrow([]);

      const nextIdx = moveIndex + 1;
      if (isAltMate || nextIdx >= currentMoves.length) {
        handlePuzzleSolved(currentPuzzle);
      } else {
        setFeedbackMsg('✅ To‘g‘ri yurish! Davom eting...');
        const replyUci = currentMoves[nextIdx];
        schedule(() => {
          const afterReply = new Chess(testBoard.fen());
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
            handlePuzzleSolved(currentPuzzle);
          }
        }, 380);
      }
      return true;
    }

    setOverlay({ statusSquare: to, statusKind: 'wrong' });
    setSelectedSq(null);
    setLegalTargets([]);

    if (mode === 'rush') {
      const nextStrikes = rushStrikes + 1;
      setRushStrikes(nextStrikes);
      setRushHistory((prev) => [...prev, 'err']);
      setFeedbackMsg(`❌ Xato! (${nextStrikes}/3 xato)`);
      if (nextStrikes >= 3) {
        schedule(() => finishRushRun(rushScore), 500);
      } else {
        schedule(() => advanceToNextPuzzle(), 550);
      }
      return false;
    }

    if (!madeMistakeOnCurrent) {
      setMadeMistakeOnCurrent(true);
      if (mode === 'rated') {
        const res = calculateNewElo(profile.elo, currentPuzzle.rating, false);
        setEloDeltaBanner(res.delta);
        updateProfile((prev) => ({
          ...prev,
          elo: res.newElo,
          streak: 0,
        }));
      } else {
        updateProfile((prev) => ({ ...prev, streak: 0 }));
      }
    }

    setFeedbackMsg('❌ Noto‘g‘ri yurish — qayta urinib ko‘ring yoki Hint bosing');
    schedule(() => setOverlay({}), 650);
    return false;
  };

  const onSquareClick = (square: Square) => {
    if (puzzleState !== 'playing' || chess.turn() !== playerColor) {
      setSelectedSq(null);
      setLegalTargets([]);
      return;
    }

    if (selectedSq && legalTargets.some((t) => t.to === square)) {
      tryPlayerMove(selectedSq, square);
      return;
    }

    const piece = chess.get(square);
    if (piece && piece.color === playerColor) {
      setSelectedSq(square);
      const moves = chess.moves({ square, verbose: true });
      setLegalTargets(
        moves.map((m) => ({
          to: m.to as Square,
          isCapture: Boolean(m.captured),
        }))
      );
    } else {
      setSelectedSq(null);
      setLegalTargets([]);
    }
  };

  const handleHintClick = () => {
    if (mode === 'rush' || puzzleState !== 'playing') return;
    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci || expectedUci.length < 4) return;
    const from = expectedUci.slice(0, 2) as Square;
    const to = expectedUci.slice(2, 4) as Square;

    if (hintStep === 0) {
      setHintStep(1);
      setHintSquare(from);
      setFeedbackMsg(`💡 Maslahat: ${from.toUpperCase()} katagidagi figurani yuring`);
    } else {
      setHintStep(2);
      setHintSquare(from);
      setHintArrow([[from, to, 'rgba(131, 204, 82, 0.92)']]);
      setFeedbackMsg(`💡 Aniq yurish: ${from.toUpperCase()} → ${to.toUpperCase()}`);
    }
  };

  const handleShowSolution = () => {
    if (mode === 'rush' || !currentPuzzle || puzzleState !== 'playing') return;
    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci || expectedUci.length < 4) return;
    if (!madeMistakeOnCurrent) {
      setMadeMistakeOnCurrent(true);
      if (mode === 'rated') {
        const res = calculateNewElo(profile.elo, currentPuzzle.rating, false);
        setEloDeltaBanner(res.delta);
        updateProfile((prev) => ({ ...prev, elo: res.newElo, streak: 0 }));
      }
    }
    const from = expectedUci.slice(0, 2) as Square;
    const to = expectedUci.slice(2, 4) as Square;
    tryPlayerMove(from, to);
  };

  const handleOpenPuzzleAnalysis = () => {
    if (!currentPuzzle || !onAnalyzePgn) return;
    const sim = new Chess(currentPuzzle.fen);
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
    onAnalyzePgn(sim.pgn(), `${currentPuzzle.title} (${currentPuzzle.rating} ELO)`);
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

  // ==================== 1. PUZZLES LOBBY ====================
  if (mode === 'lobby') {
    const activeThemeCount =
      selectedTheme.id === 'all'
        ? dbStats.total
        : dbStats.themes[selectedTheme.id] ?? 0;

    return (
      <div className="setup-screen">
        {/* Puzzle ELO & Streak Hero */}
        <div className="profile-hero glass-panel">
          <div className="profile-top">
            <div className="puzzle-hero-icon">🧩</div>
            <div className="profile-meta">
              <div className="profile-name">
                Puzzles ELO: <span className="elo-accent">{profile.elo}</span>
              </div>
              <div className="profile-sub">
                Baza: {dbStats.source === 'sqlite' ? `SQLite (${dbStats.total} masala)` : `Zaxira (${dbStats.total} masala)`}
              </div>
            </div>
          </div>

          <div className="stats-pill-row">
            <div className="stat-box">
              <strong className="stat-win">{profile.solvedCount}</strong>
              <span>Yechilgan</span>
            </div>
            <div className="stat-box">
              <strong style={{ color: '#f59e0b' }}>🔥 {profile.streak}</strong>
              <span>Seriya</span>
            </div>
            <div className="stat-box">
              <strong style={{ color: '#38bdf8' }}>{profile.bestRush3}</strong>
              <span>Rush (3m)</span>
            </div>
          </div>
        </div>

        {/* Rated Puzzles CTA */}
        <button
          className="btn-primary big-green"
          onClick={startRatedMode}
          disabled={loadingQueue}
        >
          🏆 Reytingli masala ({profile.elo} ELO)
        </button>

        {/* Puzzle Rush Section */}
        <div className="card glass-panel">
          <div className="card-title">🔥 PUZZLE RUSH (POYGA)</div>
          <div className="rush-desc">
            Osondan (200 ELO) Mastergacha (2000+) ketma-ket yeching — 3 ta xatoda poyga tugaydi!
          </div>
          <div className="rush-grid">
            <button
              className="rush-card"
              onClick={() => startRushMode('3min')}
              disabled={loadingQueue}
            >
              <span className="rush-emoji">⚡</span>
              <strong>3 daqiqa</strong>
              <small>Rekord: {profile.bestRush3}</small>
            </button>
            <button
              className="rush-card"
              onClick={() => startRushMode('5min')}
              disabled={loadingQueue}
            >
              <span className="rush-emoji">⏱</span>
              <strong>5 daqiqa</strong>
              <small>Rekord: {profile.bestRush5}</small>
            </button>
            <button
              className="rush-card"
              onClick={() => startRushMode('survival')}
              disabled={loadingQueue}
            >
              <span className="rush-emoji">🛡</span>
              <strong>Survival</strong>
              <small>Rekord: {profile.bestSurvival}</small>
            </button>
          </div>
        </div>

        {/* Mavzu (Taktika) filtri */}
        <div className="card glass-panel">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <span className="card-title" style={{ margin: 0 }}>
              📚 MAVZU BO‘YICHA FILTR
            </span>
            {selectedTheme.id !== 'all' && (
              <span className="theme-count-pill">
                {activeThemeCount > 0 ? `${activeThemeCount} ta` : 'Mavjud'}
              </span>
            )}
          </div>

          <div className="theme-chips-grid">
            {PUZZLE_THEMES.map((th) => {
              const isSelected = selectedTheme.id === th.id;
              return (
                <button
                  key={th.id}
                  className={`theme-chip-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedTheme(th)}
                >
                  <span>{th.icon}</span>
                  <span>{th.name}</span>
                </button>
              );
            })}
          </div>

          <div className="theme-active-desc">
            {selectedTheme.icon} <strong>{selectedTheme.name}:</strong> {selectedTheme.desc}
          </div>

          {selectedTheme.id !== 'all' && (
            <button
              className="btn-glass-accent"
              style={{ marginTop: 8 }}
              onClick={() => startTierMode(ALL_ELO_TIER)}
              disabled={loadingQueue}
            >
              ▶ {selectedTheme.icon} {selectedTheme.name} — Barcha ELO darajalarda boshlash
            </button>
          )}
        </div>

        {/* ELO Tier Selector (200, 600, 1000, 1500, 2000+) */}
        <div className="card glass-panel">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <span className="card-title" style={{ margin: 0 }}>
              🎯 ELO DARAJASI BO‘YICHA MASHQ
            </span>
            {selectedTheme.id !== 'all' && (
              <span className="theme-filter-badge">
                {selectedTheme.icon} {selectedTheme.name}
              </span>
            )}
          </div>

          <div className="elo-tier-list">
            {ELO_TIERS.map((tier) => (
              <button
                key={tier.id}
                className="elo-tier-btn"
                onClick={() => startTierMode(tier)}
                disabled={loadingQueue}
              >
                <div
                  className="elo-badge-pill"
                  style={{ borderColor: tier.color, color: tier.color }}
                >
                  {tier.icon} {tier.label}
                </div>
                <div className="elo-tier-info">
                  <div className="elo-tier-name">
                    {tier.name}
                    {selectedTheme.id !== 'all' ? ` • ${selectedTheme.name}` : ''}
                  </div>
                  <div className="elo-tier-desc">{tier.desc}</div>
                </div>
                <span className="action-chevron">›</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2. ACTIVE PUZZLE / PUZZLE RUSH BOARD ====================
  return (
    <div className="play-container">
      {/* Top Status Strip */}
      <div className="puzzle-topbar glass-panel">
        <button
          className="puzzle-back-pill"
          onClick={() => {
            clearScheduled();
            setMode('lobby');
          }}
        >
          ← Puzzles
        </button>

        {mode === 'rush' ? (
          <div className="rush-hud">
            <span className="rush-score-pill">🔥 {rushScore}</span>
            <span className="rush-strikes">
              {[0, 1, 2].map((idx) => (
                <span key={idx}>{idx < rushStrikes ? '❌' : '❤️'}</span>
              ))}
            </span>
            {rushVariant !== 'survival' && (
              <span
                className={`rush-clock ${rushTimeLeft <= 20 ? 'low' : ''}`}
              >
                ⏱ {formatTimer(rushTimeLeft)}
              </span>
            )}
          </div>
        ) : (
          <div className="puzzle-meta-pills">
            {mode === 'tier' && selectedTheme.id !== 'all' && (
              <span className="puzzle-elo-chip theme">
                {selectedTheme.icon} {selectedTheme.name}
              </span>
            )}
            <span className="puzzle-elo-chip">
              🎯 {currentPuzzle ? `${currentPuzzle.rating} ELO` : '...'}
            </span>
            <span className="puzzle-elo-chip own">
              Siz: {profile.elo}
              {eloDeltaBanner !== null && (
                <strong
                  style={{
                    color: eloDeltaBanner >= 0 ? '#83cc52' : '#f87171',
                    marginLeft: 4,
                  }}
                >
                  {eloDeltaBanner >= 0 ? `+${eloDeltaBanner}` : eloDeltaBanner}
                </strong>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Feedback / Theme Banner */}
      <div
        className={`puzzle-banner glass-panel ${
          puzzleState === 'solved' ? 'solved' : ''
        }`}
      >
        <div className="puzzle-banner-turn">
          {playerColor === 'w' ? '⬜ Oqlar yuradi' : '⬛ Qoralar yuradi'}
          {currentPuzzle && mode !== 'rush' && (
            <span className="puzzle-theme-tag">{currentPuzzle.title}</span>
          )}
        </div>
        <div className="puzzle-banner-msg">{feedbackMsg}</div>
      </div>

      {/* Rush progress dots */}
      {mode === 'rush' && rushHistory.length > 0 && (
        <div className="rush-dots-strip">
          {rushHistory.slice(-16).map((st, idx) => (
            <span key={idx} className={`rush-dot ${st}`}>
              {st === 'ok' ? '✓' : '✕'}
            </span>
          ))}
        </div>
      )}

      {/* Interactive Puzzle Board */}
      <PuzzleOverlayContext.Provider value={overlay}>
        <div
          className="board-glass-frame"
          style={{ width: boardSize + 8, height: boardSize + 8 }}
        >
          <Chessboard
            boardWidth={boardSize}
            position={chess.fen()}
            boardOrientation={playerColor === 'b' ? 'black' : 'white'}
            arePiecesDraggable={puzzleState === 'playing' && !rushEnded}
            onPieceDrop={tryPlayerMove}
            onSquareClick={onSquareClick}
            customDarkSquareStyle={{ backgroundColor: '#769656' }}
            customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
            customSquareStyles={customSquareStyles}
            customArrows={hintArrow}
            customSquare={CustomPuzzleSquare as any}
          />
        </div>
      </PuzzleOverlayContext.Provider>

      {/* Controls below board */}
      {mode !== 'rush' && (
        <div className="puzzle-controls">
          {puzzleState === 'solved' ? (
            <>
              <button
                className="btn-primary big-green"
                onClick={advanceToNextPuzzle}
                disabled={loadingQueue}
              >
                ▶ Keyingi masala
              </button>
              {onAnalyzePgn && (
                <button
                  className="btn-secondary"
                  onClick={handleOpenPuzzleAnalysis}
                >
                  🔍 Stockfish bilan tahlil qilish
                </button>
              )}
            </>
          ) : (
            <div className="bottom-dock glass-panel cols-3">
              <button
                className="dock-btn"
                onClick={handleHintClick}
                disabled={puzzleState !== 'playing'}
              >
                <span>💡</span>
                <small>{hintStep === 0 ? 'Hint' : 'Strelka'}</small>
              </button>
              <button
                className="dock-btn"
                onClick={handleShowSolution}
                disabled={puzzleState !== 'playing'}
              >
                <span>👁</span>
                <small>Yechim</small>
              </button>
              <button
                className="dock-btn"
                onClick={advanceToNextPuzzle}
                disabled={loadingQueue}
              >
                <span>⏭</span>
                <small>O‘tkazish</small>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Puzzle Rush Finished Modal */}
      {mode === 'rush' && rushEnded && (
        <div className="modal-backdrop">
          <div className="result-modal glass-panel">
            <div className="result-trophy">
              {rushNewRecord ? '🏆' : '🔥'}
            </div>
            <h2 className="result-title">Puzzle Rush yakunlandi!</h2>
            <p className="result-reason">
              {rushStrikes >= 3 ? '3 ta xatoga yo‘l qo‘yildi' : 'Vaqt tugadi'}
            </p>
            <div className="rush-final-score">{rushScore}</div>
            {rushNewRecord && (
              <div className="new-record-pill">✨ YANGI REKORD!</div>
            )}
            <button
              className="btn-primary big-green"
              onClick={() => startRushMode(rushVariant)}
            >
              🔄 Qayta urinish
            </button>
            <button
              className="btn-secondary"
              style={{ marginTop: 8 }}
              onClick={() => setMode('lobby')}
            >
              ← Puzzles menyusiga qaytish
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

