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
import {
  IconBlitz,
  IconCloseX,
  IconCustomBook,
  IconDailyCalendar,
  IconLevelBadge,
  IconMenuList,
  IconPlayTriangle,
  IconPuzzleRush,
  IconPuzzleShield,
  IconRapid,
  IconShieldSurvival,
  IconHintBulb,
  IconPlayTriangle as _IconPT,
  IconStreakFlame,
} from './ChessIcons';
import { getPuzzleCoachGoal } from '../utils/coachCommentary';
import { useChessTheme } from '../utils/themeManager';
import { playSoundForMove, playSuccessSound, playWrongSound } from '../utils/chessSounds';

type PuzzlePlayMode =
  | 'roadmap'
  | 'rush_setup'
  | 'custom_setup'
  | 'rated'
  | 'tier'
  | 'rush';
type RushVariant = '3min' | '5min' | 'survival';

interface PuzzleRoadmapNode {
  level: number;
  title: string;
  minElo: number;
  maxElo: number;
  coachTip: string;
}

const PUZZLE_ROADMAP_NODES: PuzzleRoadmapNode[] = [
  { level: 1, title: 'Ilk taktikalar', minElo: 200, maxElo: 450, coachTip: 'Masala yechish kunini hech qachon o‘tkazib yubormang!' },
  { level: 2, title: '1 yurishda mat', minElo: 350, maxElo: 550, coachTip: 'Har bir yurishdan oldin Shohga shoh berish yo‘llarini ko‘ring.' },
  { level: 3, title: 'Bepul figuralar', minElo: 450, maxElo: 650, coachTip: 'Himoyasiz qolgan raqib figuralarini darhol payqashni o‘rganing.' },
  { level: 4, title: 'Orqa qator zarbasi', minElo: 550, maxElo: 750, coachTip: '8-qatordagi zaif shohni Ruh va Farzin bilan nishonga oling.' },
  { level: 5, title: 'Ot vilkalari', minElo: 650, maxElo: 850, coachTip: 'Ot bilan bir yurishda ikki qimmat figuraga zarba bering!' },
  { level: 6, title: 'Bog‘lash asoslari', minElo: 750, maxElo: 950, coachTip: 'Bog‘langan figuraga yana bir hujumchi qo‘shib uni yuting.' },
  { level: 7, title: '2 yurishda mat', minElo: 850, maxElo: 1050, coachTip: 'Ajoyib temp! Majburiy shohlar zanjirini oldindan hisoblang.' },
  { level: 8, title: 'Shashka zarbalari', minElo: 950, maxElo: 1150, coachTip: 'Shohni qochirib, orqadagi Ruh yoki Farzinni qo‘lga kiriting.' },
  { level: 9, title: 'Ochiq hujumlar', minElo: 1050, maxElo: 1250, coachTip: 'Oldingi figurani siljitib, orqadagi Fil/Ruh yo‘lini oching.' },
  { level: 10, title: 'Himoyachini uzish', minElo: 1150, maxElo: 1350, coachTip: 'Muhim katakni qo‘riqlayotgan figurani chalg‘iting!' },
  { level: 11, title: 'Shoh qanoti hujumi', minElo: 1250, maxElo: 1450, coachTip: 'h7 va g7 kataklariga kombinatsion hujumlar uyushtiring.' },
  { level: 12, title: 'Bo‘g‘ma va klassik matlar', minElo: 1350, maxElo: 1550, coachTip: 'Farzin qurboni bilan klassik mat naqshlarini mustahkamlang.' },
  { level: 13, title: 'Oraliq yurishlar', minElo: 1450, maxElo: 1650, coachTip: 'Qayta urishdan oldin kuchli shoh yoki tahdid bor-yo‘qligini tekshiring.' },
  { level: 14, title: 'Qopqondagi figuralar', minElo: 1550, maxElo: 1750, coachTip: 'Raqib figurasining barcha qochish kataklarini yoping.' },
  { level: 15, title: '3 yurishda mat', minElo: 1650, maxElo: 1850, coachTip: 'Chuqur hisob-kitob: har bir raqib javobini ko‘rib chiqing.' },
  { level: 16, title: 'Sifat va figura qurboni', minElo: 1750, maxElo: 1950, coachTip: 'Tashabbus va mat uchun material qurbon qilishdan qo‘rqmang.' },
  { level: 17, title: 'Endshpil aniqligi', minElo: 1850, maxElo: 2100, coachTip: 'Piyoda poygasida bitta temp ham o‘yinni hal qiladi.' },
  { level: 18, title: 'Sokin zarbalar', minElo: 1950, maxElo: 2250, coachTip: 'Shoh bermasdan raqibni chorasiz qoldiruvchi yurishlarni toping.' },
  { level: 19, title: 'Master kombinatsiyalari', minElo: 2050, maxElo: 2450, coachTip: '2000+ darajadagi chuqur ko‘p yurishli taktikalar!' },
  { level: 20, title: 'Grandmaster cho‘qqisi', minElo: 2200, maxElo: 3000, coachTip: 'Eng kuchli Lichess taktikalari — haqiqiy chempion sinovi!' },
];

const PUZZLE_DECOR_PIECES = [
  '/learn/rook-3d.png',
  '/learn/knight-3d.png',
  '/learn/king-3d.png',
  '/learn/bishop-3d.png',
  '/learn/queen-3d.png',
];

const ALL_ELO_TIER: EloTier = {
  id: 'all_elo',
  label: '200–2600',
  name: 'Barcha ELO',
  desc: 'Barcha darajalar bo‘yicha',
  minElo: 200,
  maxElo: 3000,
  color: '#38bdf8',
  icon: '',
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
  onOpenDailyPuzzle?: () => void;
}

export const PuzzlesView: React.FC<PuzzlesViewProps> = ({
  onProfileChange,
  onAnalyzePgn,
  onOpenDailyPuzzle,
}) => {
  const [profile, setProfile] = useState<PuzzleProfile>(() => loadPuzzleProfile());
  const { darkSquareStyle, lightSquareStyle, customPieces } = useChessTheme();
  const [mode, setMode] = useState<PuzzlePlayMode>('roadmap');
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const currentLevel = useMemo(
    () => Math.min(20, Math.floor(profile.solvedCount / 5) + 1),
    [profile.solvedCount]
  );
  const solvedInCurrentLevel = profile.solvedCount % 5;
  const xpBarPct =
    currentLevel >= 20 ? 100 : Math.round((solvedInCurrentLevel / 5) * 100);

  const [focusedLevel, setFocusedLevel] = useState<number>(currentLevel);
  const focusedNode = useMemo(
    () =>
      PUZZLE_ROADMAP_NODES.find((n) => n.level === focusedLevel) ||
      PUZZLE_ROADMAP_NODES[currentLevel - 1],
    [focusedLevel, currentLevel]
  );

  const activeNodeRef = useRef<HTMLDivElement | null>(null);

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

  // Smoothly scroll the active puzzle level into center view when opening roadmap
  useEffect(() => {
    if (mode === 'roadmap' && activeNodeRef.current) {
      const id = window.setTimeout(() => {
        activeNodeRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 120);
      return () => window.clearTimeout(id);
    }
  }, [mode]);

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

  const currentPuzzle: PuzzleItem | undefined = queue[queueIdx];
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
      setFeedbackMsg(getPuzzleCoachGoal(item, solverColor));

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
            setMoveIndex(1);
            setPuzzleState('playing');
          }
        }, 380);
      } else {
        setMoveIndex(0);
        setPuzzleState('playing');
      }
    },
    [clearScheduled, schedule]
  );

  const finishRush = useCallback(
    (finalScore: number, variant: RushVariant) => {
      clearScheduled();
      setRushEnded(true);
      updateProfile((prev) => {
        const next = { ...prev };
        let beat = false;
        if (variant === '3min' && finalScore > prev.bestRush3) {
          next.bestRush3 = finalScore;
          beat = true;
        } else if (variant === '5min' && finalScore > prev.bestRush5) {
          next.bestRush5 = finalScore;
          beat = true;
        } else if (variant === 'survival' && finalScore > prev.bestSurvival) {
          next.bestSurvival = finalScore;
          beat = true;
        }
        setRushNewRecord(beat);
        return next;
      });
    },
    [clearScheduled, updateProfile]
  );

  useEffect(() => {
    if (mode !== 'rush' || rushEnded || rushVariant === 'survival') return;
    if (rushTimeLeft <= 0) {
      finishRush(rushScore, rushVariant);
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
  }, [mode, rushEnded, rushVariant, rushTimeLeft, rushScore, finishRush]);

  const fetchPuzzlesBatch = useCallback(
    async (
      minElo: number,
      maxElo: number,
      excludeIds: string[],
      themeTags: string[]
    ): Promise<PuzzleItem[]> => {
      try {
        const excludeParam = encodeURIComponent(excludeIds.slice(-150).join(','));
        const themesParam = encodeURIComponent(themeTags.join(','));
        const res = await fetch(
          `/api/puzzles?min_elo=${minElo}&max_elo=${maxElo}&limit=15&exclude=${excludeParam}&themes=${themesParam}`
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.puzzles) && data.puzzles.length > 0) {
            if (typeof data.totalInDb === 'number' && data.totalInDb > 0) {
              setDbStats((prev) => ({
                ...prev,
                total: data.totalInDb,
                source: data.source || 'sqlite',
              }));
            }
            return data.puzzles;
          }
        }
      } catch {
        // Fallback offline puzzles
      }
      return getFallbackPuzzles(minElo, maxElo, excludeIds, themeTags);
    },
    []
  );

  const startRatedMode = async () => {
    setMenuOpen(false);
    setLoadingQueue(true);
    setMode('rated');
    const minElo = Math.max(200, profile.elo - 200);
    const maxElo = Math.min(2800, profile.elo + 220);
    const items = await fetchPuzzlesBatch(minElo, maxElo, profile.solvedIds, []);
    setQueue(items);
    setQueueIdx(0);
    setLoadingQueue(false);
    if (items[0]) loadPuzzleIntoBoard(items[0]);
  };

  const startTierMode = async (tier: EloTier, themeOverride?: PuzzleThemeFilter) => {
    setMenuOpen(false);
    const activeTheme = themeOverride || selectedTheme;
    setSelectedTier(tier);
    setLoadingQueue(true);
    setMode('tier');
    const items = await fetchPuzzlesBatch(
      tier.minElo,
      tier.maxElo,
      profile.solvedIds,
      activeTheme.tags
    );
    setQueue(items);
    setQueueIdx(0);
    setLoadingQueue(false);
    if (items[0]) loadPuzzleIntoBoard(items[0]);
  };

  const startRoadmapLevel = async (node: PuzzleRoadmapNode) => {
    const customTier: EloTier = {
      id: `lvl_${node.level}`,
      label: `${node.minElo}–${node.maxElo}`,
      name: `${node.level}-bosqich • ${node.title}`,
      desc: node.coachTip,
      minElo: node.minElo,
      maxElo: node.maxElo,
      color: '#38bdf8',
      icon: '',
    };
    await startTierMode(customTier, PUZZLE_THEMES[0]);
  };

  const startRushMode = async (variant: RushVariant) => {
    setMenuOpen(false);
    setRushVariant(variant);
    setRushScore(0);
    setRushStrikes(0);
    setRushEnded(false);
    setRushNewRecord(false);
    setRushHistory([]);
    setRushTimeLeft(variant === '3min' ? 180 : variant === '5min' ? 300 : 99999);
    setLoadingQueue(true);
    setMode('rush');

    let items: PuzzleItem[] = [];
    try {
      const res = await fetch('/api/puzzles/rush?limit=35');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.puzzles) && data.puzzles.length > 0) {
          items = data.puzzles;
        }
      }
    } catch {
      // ignore
    }
    if (items.length === 0) {
      items = getFallbackRushPuzzles();
    }

    setQueue(items);
    setQueueIdx(0);
    setLoadingQueue(false);
    if (items[0]) loadPuzzleIntoBoard(items[0]);
  };

  const goToNextPuzzle = useCallback(async () => {
    const nextIndex = queueIdx + 1;
    if (nextIndex < queue.length) {
      setQueueIdx(nextIndex);
      loadPuzzleIntoBoard(queue[nextIndex]);
      return;
    }

    setLoadingQueue(true);
    let more: PuzzleItem[] = [];
    if (mode === 'rated') {
      more = await fetchPuzzlesBatch(
        Math.max(200, profile.elo - 200),
        Math.min(2800, profile.elo + 220),
        profile.solvedIds,
        []
      );
    } else if (mode === 'tier') {
      more = await fetchPuzzlesBatch(
        selectedTier.minElo,
        selectedTier.maxElo,
        profile.solvedIds,
        selectedTheme.tags
      );
    } else if (mode === 'rush') {
      more = getFallbackRushPuzzles();
    }

    setQueue(more);
    setQueueIdx(0);
    setLoadingQueue(false);
    if (more[0]) loadPuzzleIntoBoard(more[0]);
  }, [
    queueIdx,
    queue,
    mode,
    profile.elo,
    profile.solvedIds,
    selectedTier,
    selectedTheme,
    fetchPuzzlesBatch,
    loadPuzzleIntoBoard,
  ]);

  const handlePuzzleComplete = useCallback(
    (solvedCleanly: boolean, puzzle: PuzzleItem) => {
      setPuzzleState('solved');
      setSelectedSq(null);
      setLegalTargets([]);
      setHintArrow([]);
      setHintSquare(null);

      if (mode === 'rush') {
        const nextScore = rushScore + 1;
        setRushScore(nextScore);
        setRushHistory((prev) => [...prev, 'ok']);
        setFeedbackMsg(`To‘g‘ri! Hisob: ${nextScore}`);
        schedule(() => {
          goToNextPuzzle();
        }, 420);
        return;
      }

      if (mode === 'rated') {
        const { newElo, delta } = calculateNewElo(
          profile.elo,
          puzzle.rating,
          solvedCleanly
        );
        setEloDeltaBanner(delta);
        updateProfile((prev) => ({
          ...prev,
          elo: newElo,
          solvedCount: prev.solvedCount + 1,
          streak: solvedCleanly ? prev.streak + 1 : 0,
          bestStreak: Math.max(
            prev.bestStreak,
            solvedCleanly ? prev.streak + 1 : prev.streak
          ),
          solvedIds: prev.solvedIds.includes(puzzle.id)
            ? prev.solvedIds
            : [...prev.solvedIds, puzzle.id].slice(-400),
        }));
        setFeedbackMsg(
          solvedCleanly
            ? `Ajoyib! Masala yechildi (${delta >= 0 ? `+${delta}` : delta} ELO)`
            : 'Masala yechildi (xato bo‘lgani uchun reyting saqlandi)'
        );
      } else {
        updateProfile((prev) => ({
          ...prev,
          solvedCount: prev.solvedCount + 1,
          streak: solvedCleanly ? prev.streak + 1 : 0,
          bestStreak: Math.max(
            prev.bestStreak,
            solvedCleanly ? prev.streak + 1 : prev.streak
          ),
          solvedIds: prev.solvedIds.includes(puzzle.id)
            ? prev.solvedIds
            : [...prev.solvedIds, puzzle.id].slice(-400),
        }));
        setFeedbackMsg('Ajoyib! Masala muvaffaqiyatli yechildi.');
      }
    },
    [mode, rushScore, profile.elo, updateProfile, schedule, goToNextPuzzle]
  );

  const tryPlayerMove = (from: Square, to: Square): boolean => {
    if (puzzleState !== 'playing' || !currentPuzzle || rushEnded) return false;
    if (chess.turn() !== playerColor) return false;

    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci) return false;

    const expectedPromo = expectedUci.length === 5 ? expectedUci[4] : 'q';
    const nextBoard = new Chess(chess.fen());

    let playedMove;
    try {
      playedMove = nextBoard.move({ from, to, promotion: expectedPromo });
    } catch {
      return false;
    }
    if (!playedMove) return false;

    const playedUci = from + to + (playedMove.promotion ?? '');
    const isExactMatch =
      playedUci === expectedUci ||
      (expectedUci.length === 4 && from + to === expectedUci);
    const isAltMate = nextBoard.isCheckmate();

    if (isExactMatch || isAltMate) {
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
        handlePuzzleComplete(!madeMistakeOnCurrent, currentPuzzle);
      } else {
        playSoundForMove({ captured: playedMove.captured, san: playedMove.san, isCheck: nextBoard.inCheck() });
        setFeedbackMsg('To‘g‘ri yurish! Davom eting...');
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
            handlePuzzleComplete(!madeMistakeOnCurrent, currentPuzzle);
          }
        }, 360);
      }
      return true;
    }

    // Wrong move
    playWrongSound();
    setOverlay({ statusSquare: to, statusKind: 'wrong' });
    setSelectedSq(null);
    setLegalTargets([]);

    if (mode === 'rush') {
      const nextStrikes = rushStrikes + 1;
      setRushStrikes(nextStrikes);
      setRushHistory((prev) => [...prev, 'err']);
      setPuzzleState('failed');
      setFeedbackMsg(`Xato! (${nextStrikes}/3 urinish)`);

      if (nextStrikes >= 3) {
        schedule(() => {
          finishRush(rushScore, rushVariant);
        }, 650);
      } else {
        schedule(() => {
          goToNextPuzzle();
        }, 650);
      }
      return false;
    }

    if (!madeMistakeOnCurrent) {
      setMadeMistakeOnCurrent(true);
      if (mode === 'rated') {
        const { newElo, delta } = calculateNewElo(
          profile.elo,
          currentPuzzle.rating,
          false
        );
        setEloDeltaBanner(delta);
        updateProfile((prev) => ({
          ...prev,
          elo: newElo,
          streak: 0,
        }));
      } else {
        updateProfile((prev) => ({
          ...prev,
          streak: 0,
        }));
      }
    }

    setFeedbackMsg('Noto‘g‘ri yurish — qayta urinib ko‘ring yoki Hint bosing.');
    schedule(() => {
      setOverlay({});
    }, 650);
    return false;
  };

  const onSquareClick = (square: Square) => {
    if (puzzleState !== 'playing' || rushEnded || chess.turn() !== playerColor) {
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

  const handleHint = () => {
    if (puzzleState !== 'playing' || mode === 'rush' || !currentPuzzle) return;
    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci || expectedUci.length < 4) return;

    const from = expectedUci.slice(0, 2) as Square;
    const to = expectedUci.slice(2, 4) as Square;

    if (hintStep === 0) {
      setHintStep(1);
      setHintSquare(from);
      setFeedbackMsg(`Maslahat: ${from.toUpperCase()} katagidagi figurani yuring.`);
    } else {
      setHintStep(2);
      setHintSquare(from);
      setHintArrow([[from, to, 'rgba(131, 204, 82, 0.92)']]);
      setFeedbackMsg(`Aniq yurish: ${from.toUpperCase()} → ${to.toUpperCase()}`);
    }
  };

  const handleShowSolution = () => {
    if (puzzleState !== 'playing' || mode === 'rush' || !currentPuzzle) return;
    const expectedUci = currentMoves[moveIndex];
    if (!expectedUci || expectedUci.length < 4) return;

    if (!madeMistakeOnCurrent) {
      setMadeMistakeOnCurrent(true);
      if (mode === 'rated') {
        const { newElo, delta } = calculateNewElo(
          profile.elo,
          currentPuzzle.rating,
          false
        );
        setEloDeltaBanner(delta);
        updateProfile((prev) => ({ ...prev, elo: newElo, streak: 0 }));
      }
    }

    tryPlayerMove(
      expectedUci.slice(0, 2) as Square,
      expectedUci.slice(2, 4) as Square
    );
  };

  const handleAnalyzePuzzle = () => {
    if (!currentPuzzle || !onAnalyzePgn) return;
    const sim = new Chess(currentPuzzle.fen);
    for (const uci of currentMoves) {
      try {
        sim.move({
          from: uci.slice(0, 2) as Square,
          to: uci.slice(2, 4) as Square,
          promotion: uci.length === 5 ? uci[4] : 'q',
        });
      } catch {
        break;
      }
    }
    onAnalyzePgn(
      sim.pgn(),
      `Masala (${currentPuzzle.rating} ELO) • ${currentPuzzle.title}`
    );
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
    for (const target of legalTargets) {
      styles[target.to] = {
        ...styles[target.to],
        backgroundImage: target.isCapture
          ? 'radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.36) 60%, rgba(0, 0, 0, 0.36) 74%, transparent 76%)'
          : 'radial-gradient(circle, rgba(0, 0, 0, 0.28) 23%, transparent 25%)',
      };
    }
    if (chess.inCheck()) {
      const kingSq = findKingSquare(chess, chess.turn());
      if (kingSq) {
        styles[kingSq] = {
          backgroundImage:
            'radial-gradient(circle, rgba(255, 45, 45, 0.96) 0%, rgba(215, 20, 20, 0.85) 56%, rgba(160, 0, 0, 0.45) 100%)',
        };
      }
    }
    return styles;
  }, [chess, lastMoveSq, hintSquare, selectedSq, legalTargets]);

  const boardSize = Math.min(364, window.innerWidth - 24);

  // ==================== 1. CHESS.COM ISOMETRIC PUZZLES ROADMAP ====================
  if (mode === 'roadmap') {
    // Display 20 down to 1 so completed green tiles sit below and upcoming numbered tiles climb upward!
    const reversedNodes = [...PUZZLE_ROADMAP_NODES].reverse();

    return (
      <div className="pz-roadmap-shell">
        {/* Coach Bubble */}
        <div className="coach-row">
          <div className="coach-avatar-img-wrap">
            <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
          </div>
          <div className="coach-bubble">
            <div className="coach-bubble-head">
              <span className="coach-move-title">
                {focusedNode.level}-bosqich • {focusedNode.title}
              </span>
              <span className="coach-eval-pill pos">
                {focusedNode.minElo}–{focusedNode.maxElo}
              </span>
            </div>
            <div className="coach-text">
              {menuOpen
                ? 'Quyidagi masala rejimlaridan birini tanlang:'
                : focusedNode.coachTip}
            </div>
          </div>
        </div>

        {/* Deep Blue Isometric Crystal Roadmap */}
        <div className="pz-iso-stage">
          <div className="cc-ambient-facets pz-crystal-facets" />

          <div className="pz-iso-track">
            {reversedNodes.map((node, idx) => {
              const isDone = node.level < currentLevel;
              const isCurrent = node.level === currentLevel;
              const isFocused = node.level === focusedLevel;

              // Chess.com zig-zag stepping pattern
              const pat = node.level % 4;
              const colClass =
                pat === 1
                  ? 'col-left'
                  : pat === 2
                  ? 'col-center'
                  : pat === 3
                  ? 'col-right'
                  : 'col-center';

              const showDecor = node.level % 2 === 0 && !isCurrent;
              const decorSide = pat === 2 ? 'decor-right' : 'decor-left';
              const decorImg =
                PUZZLE_DECOR_PIECES[node.level % PUZZLE_DECOR_PIECES.length];

              return (
                <div
                  key={node.level}
                  ref={isCurrent ? activeNodeRef : undefined}
                  className="pz-iso-row"
                >
                  {showDecor && (
                    <img
                      src={decorImg}
                      alt=""
                      className={`pz-3d-decor ${decorSide}`}
                      loading="lazy"
                    />
                  )}

                  <div className={`iso-tile-slot ${colClass}`}>
                    {isCurrent && (
                      <div className="pz-current-pawn-wrap">
                        <span className="pz-current-tag">{profile.elo}</span>
                        <img
                          src="/learn/pawn-3d.png"
                          alt=""
                          className="pz-current-pawn"
                        />
                      </div>
                    )}

                    <button
                      className={`pz-iso-tile ${
                        isDone ? 'done' : isCurrent ? 'current' : 'upcoming'
                      } ${isFocused && !isCurrent ? 'focused' : ''}`}
                      onClick={() => {
                        if (focusedLevel === node.level) {
                          startRoadmapLevel(node);
                        } else {
                          setFocusedLevel(node.level);
                        }
                      }}
                      aria-label={`${node.level}-bosqich: ${node.title}`}
                    >
                      <span className="pz-tile-surface">
                        {isDone ? (
                          <span className="pz-tile-check">✓</span>
                        ) : isCurrent ? null : (
                          <span className="pz-tile-num">{node.level}</span>
                        )}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating XP / ELO Progress Overlay (matches Chess.com yellow bar + level badge!) */}
        <div className="pz-xp-dock">
          <div className="pz-xp-top">
            <div className="pz-xp-nums">
              <strong className="pz-xp-elo">{profile.elo} ELO</strong>
              <span className="pz-xp-streak">
                <IconStreakFlame size={16} />
                {profile.streak}
              </span>
            </div>
            <span className="pz-db-pill">
              {dbStats.source === 'sqlite'
                ? `${dbStats.total.toLocaleString()} masala`
                : `Zaxira (${dbStats.total})`}
            </span>
          </div>
          <div className="pz-xp-bar-row">
            <div className="pz-xp-track">
              <div className="pz-xp-fill" style={{ width: `${Math.max(8, xpBarPct)}%` }} />
            </div>
            <IconLevelBadge
              level={Math.min(20, currentLevel + 1)}
              size={30}
              className="pz-xp-badge"
            />
          </div>
        </div>

        {/* Backdrop when Menu Sheet is open */}
        {menuOpen && (
          <div
            className="pz-sheet-backdrop"
            onClick={() => setMenuOpen(false)}
          />
        )}

        {/* Chess.com Bottom Sheet Menu (Daily Puzzle / Puzzle Rush / Rated / Custom Puzzles) */}
        {menuOpen && (
          <div className="pz-sheet-floating">
            <button
              className="pz-sheet-btn"
              onClick={() => {
                setMenuOpen(false);
                onOpenDailyPuzzle?.();
              }}
            >
              <IconDailyCalendar size={28} />
              <span>Kunlik masala</span>
            </button>

            <button
              className="pz-sheet-btn"
              onClick={() => {
                setMenuOpen(false);
                setMode('rush_setup');
              }}
            >
              <IconPuzzleRush size={28} />
              <span>Puzzle Rush</span>
            </button>

            <button
              className="pz-sheet-btn"
              onClick={() => {
                setMenuOpen(false);
                startRatedMode();
              }}
            >
              <IconPuzzleShield size={28} />
              <span>Reytingli masala ({profile.elo})</span>
            </button>

            <button
              className="pz-sheet-btn"
              onClick={() => {
                setMenuOpen(false);
                setMode('custom_setup');
              }}
            >
              <IconCustomBook size={28} />
              <span>Maxsus masalalar</span>
            </button>
          </div>
        )}

        {/* Sticky Bottom Action Bar: [ ☰ / ✕ ] + [ Masalalar yechish ] */}
        <div className="pz-sticky-bar">
          <button
            className="pz-menu-toggle"
            onClick={() => setMenuOpen((v) => !v)}
            title="Masala rejimlari"
          >
            {menuOpen ? <IconCloseX size={22} /> : <IconMenuList size={22} />}
          </button>
          <button
            className="btn-next-green pz-solve-cta"
            onClick={() => {
              if (focusedLevel !== currentLevel) {
                startRoadmapLevel(focusedNode);
              } else {
                startRatedMode();
              }
            }}
            disabled={loadingQueue}
          >
            <IconPlayTriangle size={16} />
            <span>
              {loadingQueue
                ? 'Yuklanmoqda...'
                : focusedLevel !== currentLevel
                ? `${focusedNode.level}-bosqichni yechish`
                : 'Masalalar yechish'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== 2. DEDICATED PUZZLE RUSH HUB ====================
  if (mode === 'rush_setup') {
    return (
      <div className="setup-screen">
        <div className="puzzle-topbar glass-panel">
          <button
            className="puzzle-back-pill"
            onClick={() => setMode('roadmap')}
          >
            ← Puzzles
          </button>
          <span className="puzzle-elo-chip">Puzzle Rush</span>
        </div>

        <div className="card glass-panel pz-sub-hero">
          <IconPuzzleRush size={52} />
          <div className="pz-sub-hero-title">Puzzle Rush (Poyga)</div>
          <div className="rush-desc" style={{ textAlign: 'center', margin: 0 }}>
            Osondan (200 ELO) Mastergacha (2000+) ketma-ket yeching — 3 ta xatoda poyga tugaydi.
          </div>
        </div>

        <div className="pz-rush-stack">
          <button
            className="pz-rush-option cc-dark-card"
            onClick={() => startRushMode('3min')}
            disabled={loadingQueue}
          >
            <IconBlitz size={38} />
            <div className="pz-rush-option-info">
              <strong>3 daqiqa</strong>
              <small>Tezkor blitz poyga • Rekord: {profile.bestRush3}</small>
            </div>
            <span className="action-chevron">›</span>
          </button>

          <button
            className="pz-rush-option cc-dark-card"
            onClick={() => startRushMode('5min')}
            disabled={loadingQueue}
          >
            <IconRapid size={38} />
            <div className="pz-rush-option-info">
              <strong>5 daqiqa</strong>
              <small>O‘rtacha tezlik • Rekord: {profile.bestRush5}</small>
            </div>
            <span className="action-chevron">›</span>
          </button>

          <button
            className="pz-rush-option cc-dark-card"
            onClick={() => startRushMode('survival')}
            disabled={loadingQueue}
          >
            <IconShieldSurvival size={38} />
            <div className="pz-rush-option-info">
              <strong>Survival (Vaqtsiz)</strong>
              <small>3 ta xatogacha cheksiz vaqt • Rekord: {profile.bestSurvival}</small>
            </div>
            <span className="action-chevron">›</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== 3. DEDICATED CUSTOM PUZZLES HUB ====================
  if (mode === 'custom_setup') {
    const activeThemeCount =
      selectedTheme.id === 'all'
        ? dbStats.total
        : dbStats.themes[selectedTheme.id] ?? 0;

    return (
      <div className="setup-screen">
        <div className="puzzle-topbar glass-panel">
          <button
            className="puzzle-back-pill"
            onClick={() => setMode('roadmap')}
          >
            ← Puzzles
          </button>
          <span className="puzzle-elo-chip">Maxsus masalalar</span>
        </div>

        {/* Theme Filter */}
        <div className="card glass-panel">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <span className="card-title" style={{ margin: 0 }}>
              MAVZU BO‘YICHA FILTR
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
                  className={`theme-chip-btn clean-chip ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedTheme(th)}
                >
                  <span>{th.name}</span>
                </button>
              );
            })}
          </div>

          <div className="theme-active-desc">
            <strong>{selectedTheme.name}:</strong> {selectedTheme.desc}
          </div>

          <button
            className="btn-primary big-green"
            style={{ marginTop: 10 }}
            onClick={() => startTierMode(ALL_ELO_TIER)}
            disabled={loadingQueue}
          >
            ▶ {selectedTheme.name} — Boshlash
          </button>
        </div>

        {/* ELO Range Selector */}
        <div className="card glass-panel">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <span className="card-title" style={{ margin: 0 }}>
              ELO DARAJASI BO‘YICHA
            </span>
            {selectedTheme.id !== 'all' && (
              <span className="theme-filter-badge">{selectedTheme.name}</span>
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
                  {tier.label}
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

  // ==================== 4. ACTIVE PUZZLE / PUZZLE RUSH BOARD ====================
  return (
    <div className="play-container">
      {/* Top Status Strip */}
      <div className="puzzle-topbar glass-panel">
        <button
          className="puzzle-back-pill"
          onClick={() => {
            clearScheduled();
            setMode('roadmap');
          }}
        >
          ← Puzzles
        </button>

        {mode === 'rush' ? (
          <div className="rush-live-hud">
            <span className="rush-score-chip">✓ {rushScore}</span>
            <span className="rush-strikes-chip">
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < rushStrikes ? 'strike-on' : 'strike-off'}>
                  ✕
                </span>
              ))}
            </span>
            {rushVariant !== 'survival' && (
              <span className={`rush-timer-chip ${rushTimeLeft <= 20 ? 'low' : ''}`}>
                {formatTimer(rushTimeLeft)}
              </span>
            )}
          </div>
        ) : (
          <div className="puzzle-meta-pills">
            {currentPuzzle && (
              <span className="puzzle-elo-chip">{currentPuzzle.rating} ELO</span>
            )}
            <span className="puzzle-elo-chip own">
              Siz: {profile.elo}
              {eloDeltaBanner !== null && (
                <strong className={eloDeltaBanner >= 0 ? 'delta-pos' : 'delta-neg'}>
                  {' '}
                  {eloDeltaBanner >= 0 ? `+${eloDeltaBanner}` : eloDeltaBanner}
                </strong>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Chess.com Coach Speech Bubble for Puzzles */}
      <div className="coach-row">
        <div className="coach-avatar-img-wrap">
          <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
        </div>
        <div
          className={`coach-bubble cc-white-bubble ${
            puzzleState === 'solved'
              ? 'cc-bubble-ok'
              : puzzleState === 'failed'
              ? 'cc-bubble-err'
              : ''
          }`}
        >
          <div className="coach-bubble-head">
            <span className="coach-move-title">
              {playerColor === 'w' ? 'Oqlar yuradi' : 'Qoralar yuradi'}
            </span>
            {currentPuzzle && (
              <span className="coach-eval-pill pos">{currentPuzzle.title}</span>
            )}
          </div>
          <div className="coach-text">
            {loadingQueue ? 'Masalalar yuklanmoqda...' : feedbackMsg}
          </div>
        </div>
      </div>

      {/* Rush progress strip */}
      {mode === 'rush' && rushHistory.length > 0 && (
        <div className="rush-dots-row">
          {rushHistory.slice(-18).map((res, idx) => (
            <span key={idx} className={`rush-dot ${res}`}>
              {res === 'ok' ? '✓' : '✕'}
            </span>
          ))}
        </div>
      )}

      {/* Chessboard */}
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
            customDarkSquareStyle={darkSquareStyle}
            customLightSquareStyle={lightSquareStyle}
            customPieces={customPieces}
            customSquareStyles={customSquareStyles}
            customArrows={hintArrow}
            customSquare={CustomPuzzleSquare as any}
          />
        </div>
      </PuzzleOverlayContext.Provider>

      {/* Bottom Controls */}
      {mode !== 'rush' && (
        <div className="puzzle-controls">
          {puzzleState === 'solved' ? (
            <>
              <button
                className="btn-primary big-green"
                onClick={goToNextPuzzle}
                disabled={loadingQueue}
              >
                ▶ Keyingi masala
              </button>
              <div className="bottom-btn-row" style={{ marginTop: 8 }}>
                <button className="btn-secondary" onClick={handleAnalyzePuzzle}>
                  Tahlil qilish
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => currentPuzzle && loadPuzzleIntoBoard(currentPuzzle)}
                >
                  Qayta ishlash
                </button>
              </div>
            </>
          ) : (
            <div className="bottom-dock glass-panel cols-3">
              <button
                className="dock-btn"
                onClick={handleHint}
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
              <button className="dock-btn" onClick={goToNextPuzzle}>
                <span>⏭</span>
                <small>O‘tkazish</small>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Puzzle Rush Game Over Modal */}
      {mode === 'rush' && rushEnded && (
        <div className="modal-backdrop">
          <div className="result-modal glass-panel">
            <div className="result-trophy" style={{ display: 'flex', justifyContent: 'center' }}>
              <IconPuzzleRush size={54} />
            </div>
            <h2 className="result-title">Puzzle Rush yakunlandi!</h2>
            <p className="result-reason">
              {rushNewRecord
                ? 'Yangi shaxsiy rekord o‘rnatdingiz!'
                : 'Ajoyib harakat! Yana bir bor urinib ko‘ring.'}
            </p>
            <div className="rush-final-score">{rushScore}</div>
            <div className="rush-final-sub">
              {rushVariant === '3min'
                ? `3 daqiqalik rekord: ${profile.bestRush3}`
                : rushVariant === '5min'
                ? `5 daqiqalik rekord: ${profile.bestRush5}`
                : `Survival rekordi: ${profile.bestSurvival}`}
            </div>

            <button
              className="btn-primary big-green"
              onClick={() => startRushMode(rushVariant)}
            >
              Qayta boshlash
            </button>
            <button
              className="btn-secondary"
              style={{ marginTop: 8 }}
              onClick={() => setMode('roadmap')}
            >
              Puzzles xaritasi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

