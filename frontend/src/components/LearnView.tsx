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
  CORE_LESSONS,
  CoreLesson,
  OPENINGS_52,
  OpeningLesson,
} from '../data/learnData';
import {
  PuzzleItem,
  getFallbackPuzzles,
} from '../data/fallbackPuzzles';
import {
  IconCloseX,
  IconMenuList,
  IconPlayTriangle,
} from './ChessIcons';
import { useChessTheme } from '../utils/themeManager';
import {
  LearnProgress,
  loadLearnProgress,
  markLessonCompleted,
  markOpeningCompleted,
} from '../utils/learnStorage';

type LearnSubView =
  | 'roadmap'
  | 'lesson_intro'
  | 'lesson_play'
  | 'openings_grid'
  | 'opening_intro'
  | 'opening_play'
  | 'library';

const DECOR_PIECES = [
  '/learn/pawn-3d.png',
  '/learn/rook-3d.png',
  '/learn/knight-3d.png',
  '/learn/bishop-3d.png',
  '/learn/queen-3d.png',
  '/learn/king-3d.png',
];

interface LearnOverlayState {
  badgeSquare?: Square;
  badgeKind?: 'correct' | 'wrong';
}

const LearnOverlayContext = createContext<LearnOverlayState>({});

const CustomLearnSquare = React.forwardRef<HTMLDivElement, any>(
  ({ square, children, style }, ref) => {
    const ov = useContext(LearnOverlayContext);
    return (
      <div ref={ref} style={{ ...style, position: 'relative' }}>
        {children}
        {ov.badgeSquare === square && ov.badgeKind === 'correct' && (
          <div className="puzzle-sq-badge ok">✓</div>
        )}
        {ov.badgeSquare === square && ov.badgeKind === 'wrong' && (
          <div className="puzzle-sq-badge err">✕</div>
        )}
      </div>
    );
  }
);

const PIECE_UNICODE: Record<string, string> = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
};

const MiniBoardPreview: React.FC<{ fen: string; flip?: boolean }> = ({
  fen,
  flip = false,
}) => {
  const rows = useMemo(() => {
    const boardPart = fen.split(' ')[0];
    const grid: (string | null)[][] = [];
    for (const rankStr of boardPart.split('/')) {
      const row: (string | null)[] = [];
      for (const ch of rankStr) {
        if (/\d/.test(ch)) {
          const emptyCount = parseInt(ch, 10);
          for (let i = 0; i < emptyCount; i++) row.push(null);
        } else {
          const isWhite = ch === ch.toUpperCase();
          const key = `${isWhite ? 'w' : 'b'}${ch.toLowerCase()}`;
          row.push(PIECE_UNICODE[key] || null);
        }
      }
      grid.push(row);
    }
    if (flip) return grid.slice().reverse().map((r) => r.slice().reverse());
    return grid;
  }, [fen, flip]);

  return (
    <div className="mini-board-grid">
      {rows.map((row, rIdx) =>
        row.map((piece, cIdx) => {
          const isLight = (rIdx + cIdx) % 2 === 0;
          return (
            <div key={`${rIdx}-${cIdx}`} className={`mini-sq ${isLight ? 'light' : 'dark'}`}>
              {piece && (
                <span className={`mini-piece ${piece.charCodeAt(0) <= 9817 ? 'w' : 'b'}`}>
                  {piece}
                </span>
              )}
            </div>
          );
        })
      )}
      <div className="mini-play-circle">▶</div>
    </div>
  );
};

interface LearnViewProps {
  onPlayCoach: () => void;
  onProgressChange?: (p: LearnProgress) => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  onPlayCoach,
  onProgressChange,
}) => {
  const [progress, setProgress] = useState<LearnProgress>(() => loadLearnProgress());
  const { darkSquareStyle, lightSquareStyle, customPieces } = useChessTheme();
  const [subView, setSubView] = useState<LearnSubView>('roadmap');
  const [menuSheetOpen, setMenuSheetOpen] = useState<boolean>(false);
  const nextLessonRef = useRef<HTMLDivElement | null>(null);

  const nextCoreLesson = useMemo(() => {
    return (
      CORE_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) ||
      CORE_LESSONS[0]
    );
  }, [progress.completedLessons]);

  const [focusedLessonId, setFocusedLessonId] = useState<string>(nextCoreLesson.id);
  const focusedLesson = useMemo(
    () => CORE_LESSONS.find((l) => l.id === focusedLessonId) || nextCoreLesson,
    [focusedLessonId, nextCoreLesson]
  );

  // Active 10-task lesson state
  const [activeLesson, setActiveLesson] = useState<CoreLesson>(CORE_LESSONS[0]);
  const [lessonTasks, setLessonTasks] = useState<PuzzleItem[]>([]);
  const [loadingTasks, setLoadingTasks] = useState<boolean>(false);
  const [taskIdx, setTaskIdx] = useState<number>(0);
  const [taskMoveIdx, setTaskMoveIdx] = useState<number>(1);
  const [taskColor, setTaskColor] = useState<'w' | 'b'>('w');
  const [chStatus, setChStatus] = useState<'setup' | 'playing' | 'correct' | 'wrong'>('playing');
  const [lessonCompletedModal, setLessonCompletedModal] = useState<boolean>(false);
  const [mistakesInLesson, setMistakesInLesson] = useState<number>(0);

  // Active opening state
  const [activeOpening, setActiveOpening] = useState<OpeningLesson>(OPENINGS_52[0]);
  const [openingFilter, setOpeningFilter] = useState<string>('all');
  const [openingSearch, setOpeningSearch] = useState<string>('');
  const [openingPly, setOpeningPly] = useState<number>(0);
  const [openingStepDone, setOpeningStepDone] = useState<boolean>(false);

  // Shared interactive board state
  const [chess, setChess] = useState<Chess>(() => new Chess());
  const [lastMoveSq, setLastMoveSq] = useState<{ from: Square; to: Square } | null>(null);
  const [coachTitle, setCoachTitle] = useState<string>('');
  const [coachText, setCoachText] = useState<string>('');
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [hintSquare, setHintSquare] = useState<Square | null>(null);
  const [hintArrow, setHintArrow] = useState<[Square, Square, string][]>([]);
  const [overlay, setOverlay] = useState<LearnOverlayState>({});
  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<{ to: Square; isCapture: boolean }[]>([]);

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  useEffect(() => {
    if (subView === 'roadmap' && nextLessonRef.current) {
      const id = window.setTimeout(() => {
        nextLessonRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 140);
      return () => window.clearTimeout(id);
    }
  }, [subView]);

  // Fetch 10 tasks for a lesson from /api/learn/lesson (SQLite 10,045 puzzles) + fallback
  const fetchLessonTasks = useCallback(async (lesson: CoreLesson): Promise<PuzzleItem[]> => {
    try {
      const res = await fetch(
        `/api/learn/lesson?min_elo=${lesson.minElo}&max_elo=${lesson.maxElo}&themes=${encodeURIComponent(
          lesson.themes
        )}&count=10`
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.challenges) && data.challenges.length > 0) {
          return data.challenges.slice(0, 10);
        }
      }
    } catch {
      // fallback below
    }
    const tags = lesson.themes.split(',').map((t) => t.trim()).filter(Boolean);
    const fb = getFallbackPuzzles(lesson.minElo, lesson.maxElo, [], tags);
    const out: PuzzleItem[] = [];
    while (out.length < 10 && fb.length > 0) {
      out.push(...fb);
    }
    return out.slice(0, 10);
  }, []);

  // Load task #index into board (animate opponent's setup move moves[0])
  const loadTask = useCallback(
    (tasks: PuzzleItem[], index: number, lesson: CoreLesson) => {
      clearTimer();
      const item = tasks[index];
      if (!item) return;

      const base = new Chess(item.fen);
      const moves = item.moves.trim().split(/\s+/);
      const setupUci = moves[0];
      const solverColor: 'w' | 'b' = base.turn() === 'w' ? 'b' : 'w';

      setTaskIdx(index);
      setTaskColor(solverColor);
      setChess(base);
      setLastMoveSq(null);
      setChStatus('setup');
      setOverlay({});
      setSelectedSq(null);
      setLegalTargets([]);
      setHintStep(0);
      setHintSquare(null);
      setHintArrow([]);
      setCoachTitle(solverColor === 'w' ? '⬜ Oqlar yuradi' : '⬛ Qoralar yuradi');
      setCoachText(`${lesson.title} — ${item.title || 'Eng kuchli yurishni toping!'}`);

      if (setupUci && setupUci.length >= 4) {
        timerRef.current = window.setTimeout(() => {
          const afterSetup = new Chess(item.fen);
          const from = setupUci.slice(0, 2) as Square;
          const to = setupUci.slice(2, 4) as Square;
          const promo = setupUci.length === 5 ? setupUci[4] : 'q';
          try {
            afterSetup.move({ from, to, promotion: promo });
            setChess(afterSetup);
            setLastMoveSq({ from, to });
            setTaskMoveIdx(1);
            setChStatus('playing');
            // First task of lesson 1-3 gets a gentle guide arrow
            if (index === 0 && lesson.number <= 3 && moves[1] && moves[1].length >= 4) {
              setHintArrow([
                [
                  moves[1].slice(0, 2) as Square,
                  moves[1].slice(2, 4) as Square,
                  'rgba(245, 166, 35, 0.92)',
                ],
              ]);
            }
          } catch {
            setTaskMoveIdx(1);
            setChStatus('playing');
          }
        }, 360);
      } else {
        setTaskMoveIdx(0);
        setChStatus('playing');
      }
    },
    [clearTimer]
  );

  const openLessonIntro = async (lesson: CoreLesson) => {
    setActiveLesson(lesson);
    setMenuSheetOpen(false);
    setLessonCompletedModal(false);
    setSubView('lesson_intro');
    setLoadingTasks(true);
    const tasks = await fetchLessonTasks(lesson);
    setLessonTasks(tasks);
    setLoadingTasks(false);
  };

  const beginCoreLesson = async (lesson: CoreLesson) => {
    setMistakesInLesson(0);
    setLessonCompletedModal(false);
    let tasks = lessonTasks;
    if (tasks.length === 0 || activeLesson.id !== lesson.id) {
      setLoadingTasks(true);
      tasks = await fetchLessonTasks(lesson);
      setLessonTasks(tasks);
      setLoadingTasks(false);
    }
    setSubView('lesson_play');
    loadTask(tasks, 0, lesson);
  };

  const startOpeningPractice = useCallback(
    (op: OpeningLesson) => {
      clearTimer();
      setActiveOpening(op);
      setChStatus('playing');
      setOpeningStepDone(false);
      setLessonCompletedModal(false);
      setMistakesInLesson(0);
      setOverlay({});
      setLastMoveSq(null);
      setSelectedSq(null);
      setLegalTargets([]);
      setHintStep(0);
      setHintSquare(null);
      setSubView('opening_play');

      const startBoard = new Chess();
      setChess(startBoard);

      if (op.side === 'w') {
        setOpeningPly(0);
        const firstUci = op.moves[0];
        setCoachTitle('⬜ Oqlar yuradi');
        setCoachText(op.notes[0] || `Asosiy yurish: ${op.sanMoves[0]}`);
        setHintArrow([
          [
            firstUci.slice(0, 2) as Square,
            firstUci.slice(2, 4) as Square,
            'rgba(245, 166, 35, 0.92)',
          ],
        ]);
      } else {
        setOpeningPly(0);
        setCoachTitle('⬛ Qoralar tayyorlanmoqda...');
        setCoachText(`Oqlar ${op.sanMoves[0]} yurishini bajarmoqda...`);
        setHintArrow([]);
        timerRef.current = window.setTimeout(() => {
          const afterWhite = new Chess();
          const wUci = op.moves[0];
          afterWhite.move({
            from: wUci.slice(0, 2) as Square,
            to: wUci.slice(2, 4) as Square,
            promotion: wUci.length === 5 ? wUci[4] : 'q',
          });
          setChess(afterWhite);
          setLastMoveSq({ from: wUci.slice(0, 2) as Square, to: wUci.slice(2, 4) as Square });
          setOpeningPly(1);
          const bUci = op.moves[1];
          setCoachTitle('⬛ Qoralar yuradi');
          setCoachText(op.notes[0] || `Asosiy yurish: ${op.sanMoves[1]}`);
          setHintArrow([
            [
              bUci.slice(0, 2) as Square,
              bUci.slice(2, 4) as Square,
              'rgba(245, 166, 35, 0.92)',
            ],
          ]);
        }, 420);
      }
    },
    [clearTimer]
  );

  const handleInteractiveMove = (from: Square, to: Square): boolean => {
    if (chStatus !== 'playing' || lessonCompletedModal) return false;

    if (subView === 'lesson_play') {
      const item = lessonTasks[taskIdx];
      if (!item) return false;
      const moves = item.moves.trim().split(/\s+/);
      const expected = moves[taskMoveIdx];
      if (!expected) return false;

      const promo = expected.length === 5 ? expected[4] : 'q';
      const nextBoard = new Chess(chess.fen());
      let mv;
      try {
        mv = nextBoard.move({ from, to, promotion: promo });
      } catch {
        return false;
      }
      if (!mv) return false;

      const playedUci = from + to + (mv.promotion ?? '');
      const isMatch =
        playedUci === expected ||
        (expected.length === 4 && from + to === expected) ||
        nextBoard.isCheckmate();

      setChess(nextBoard);
      setLastMoveSq({ from, to });
      setHintArrow([]);
      setHintSquare(null);
      setSelectedSq(null);
      setLegalTargets([]);

      if (!isMatch) {
        setMistakesInLesson((m) => m + 1);
        setChStatus('wrong');
        setOverlay({ badgeSquare: to, badgeKind: 'wrong' });
        setCoachTitle(`${mv.san} noto‘g‘ri`);
        setCoachText('Bu yurish eng kuchli emas — qayta urinib ko‘ring yoki Hint bosing!');
        return true;
      }

      setOverlay({ badgeSquare: to, badgeKind: 'correct' });
      const nextMIdx = taskMoveIdx + 1;

      if (nextBoard.isCheckmate() || nextMIdx >= moves.length) {
        setChStatus('correct');
        setCoachTitle(`${mv.san} to‘g‘ri!`);
        setCoachText(
          taskIdx + 1 >= lessonTasks.length
            ? 'Tabriklaymiz! Barcha 10 ta topshiriqni muvaffaqiyatli yakunladingiz!'
            : 'Barakalla! Keyingi topshiriqqa o‘ting.'
        );
        return true;
      }

      // Multi-move puzzle: play opponent's reply
      setCoachTitle(`${mv.san} to‘g‘ri!`);
      setCoachText('Raqib javob qaytarmoqda...');
      const replyUci = moves[nextMIdx];
      timerRef.current = window.setTimeout(() => {
        const afterReply = new Chess(nextBoard.fen());
        const rFrom = replyUci.slice(0, 2) as Square;
        const rTo = replyUci.slice(2, 4) as Square;
        const rPromo = replyUci.length === 5 ? replyUci[4] : 'q';
        try {
          afterReply.move({ from: rFrom, to: rTo, promotion: rPromo });
          setChess(afterReply);
          setLastMoveSq({ from: rFrom, to: rTo });
          setOverlay({});
          setTaskMoveIdx(nextMIdx + 1);
          setHintStep(0);
          setCoachTitle(taskColor === 'w' ? '⬜ Oqlar yuradi' : '⬛ Qoralar yuradi');
          setCoachText('Ajoyib! Kombinatsiyani davom ettiring.');
        } catch {
          setChStatus('correct');
        }
      }, 380);

      return true;
    }

    if (subView === 'opening_play') {
      const expected = activeOpening.moves[openingPly];
      if (!expected) return false;
      const promo = expected.length === 5 ? expected[4] : 'q';
      const nextBoard = new Chess(chess.fen());
      let mv;
      try {
        mv = nextBoard.move({ from, to, promotion: promo });
      } catch {
        return false;
      }
      if (!mv) return false;

      const playedUci = from + to + (mv.promotion ?? '');
      const isMatch =
        playedUci === expected ||
        (expected.length === 4 && from + to === expected);

      setChess(nextBoard);
      setLastMoveSq({ from, to });
      setHintArrow([]);
      setHintSquare(null);
      setSelectedSq(null);
      setLegalTargets([]);

      if (!isMatch) {
        setMistakesInLesson((m) => m + 1);
        setChStatus('wrong');
        setOverlay({ badgeSquare: to, badgeKind: 'wrong' });
        setCoachTitle(`${mv.san} noto‘g‘ri`);
        setCoachText(
          `Bu debyutning asosiy yurishi — ${activeOpening.sanMoves[openingPly]}. Qayta urinib ko‘ring!`
        );
        return true;
      }

      setOverlay({ badgeSquare: to, badgeKind: 'correct' });
      const nextPly = openingPly + 1;

      if (nextPly >= activeOpening.moves.length) {
        setChStatus('correct');
        setOpeningStepDone(true);
        setCoachTitle(`${mv.san} to‘g‘ri!`);
        setCoachText(`Tabriklaymiz! "${activeOpening.title}" debyutini to‘liq o‘zlashtirdingiz!`);
        return true;
      }

      setCoachTitle(`${mv.san} to‘g‘ri!`);
      setCoachText('Raqib javob qaytarmoqda...');
      const replyUci = activeOpening.moves[nextPly];
      timerRef.current = window.setTimeout(() => {
        const afterReply = new Chess(nextBoard.fen());
        const rFrom = replyUci.slice(0, 2) as Square;
        const rTo = replyUci.slice(2, 4) as Square;
        afterReply.move({
          from: rFrom,
          to: rTo,
          promotion: replyUci.length === 5 ? replyUci[4] : 'q',
        });
        setChess(afterReply);
        setLastMoveSq({ from: rFrom, to: rTo });
        setOverlay({});

        const afterReplyPly = nextPly + 1;
        if (afterReplyPly >= activeOpening.moves.length) {
          setChStatus('correct');
          setOpeningStepDone(true);
          setCoachTitle('Ajoyib!');
          setCoachText(`"${activeOpening.title}" asosiy liniyasi muvaffaqiyatli yakunlandi!`);
        } else {
          setOpeningPly(afterReplyPly);
          const noteIdx = Math.floor(afterReplyPly / 2);
          const nextTarget = activeOpening.moves[afterReplyPly];
          setCoachTitle(activeOpening.side === 'w' ? '⬜ Oqlar yuradi' : '⬛ Qoralar yuradi');
          setCoachText(
            activeOpening.notes[noteIdx] ||
              `Keyingi yurish: ${activeOpening.sanMoves[afterReplyPly]}`
          );
          setHintStep(0);
          setHintArrow(
            afterReplyPly <= 2
              ? [
                  [
                    nextTarget.slice(0, 2) as Square,
                    nextTarget.slice(2, 4) as Square,
                    'rgba(245, 166, 35, 0.92)',
                  ],
                ]
              : []
          );
        }
      }, 420);

      return true;
    }

    return false;
  };

  const handleRetryCurrent = () => {
    if (subView === 'lesson_play') {
      const item = lessonTasks[taskIdx];
      if (!item) return;
      const moves = item.moves.trim().split(/\s+/);
      const b = new Chess(item.fen);
      for (let i = 0; i < taskMoveIdx; i++) {
        const u = moves[i];
        b.move({
          from: u.slice(0, 2) as Square,
          to: u.slice(2, 4) as Square,
          promotion: u.length === 5 ? u[4] : 'q',
        });
      }
      setChess(b);
      setChStatus('playing');
      setOverlay({});
      setCoachTitle(taskColor === 'w' ? '⬜ Oqlar yuradi' : '⬛ Qoralar yuradi');
      setCoachText(`${activeLesson.title} — qayta urinib ko‘ring!`);
    } else if (subView === 'opening_play') {
      const b = new Chess();
      for (let i = 0; i < openingPly; i++) {
        const u = activeOpening.moves[i];
        b.move({
          from: u.slice(0, 2) as Square,
          to: u.slice(2, 4) as Square,
          promotion: u.length === 5 ? u[4] : 'q',
        });
      }
      setChess(b);
      setChStatus('playing');
      setOverlay({});
      const noteIdx = Math.floor(openingPly / 2);
      setCoachTitle(activeOpening.side === 'w' ? '⬜ Oqlar yuradi' : '⬛ Qoralar yuradi');
      setCoachText(
        activeOpening.notes[noteIdx] ||
          `Asosiy yurishni toping: ${activeOpening.sanMoves[openingPly]}`
      );
    }
  };

  const handleHint = () => {
    if (chStatus !== 'playing') return;
    let expected = '';
    if (subView === 'lesson_play') {
      const item = lessonTasks[taskIdx];
      expected = item ? item.moves.trim().split(/\s+/)[taskMoveIdx] || '' : '';
    } else if (subView === 'opening_play') {
      expected = activeOpening.moves[openingPly] || '';
    }
    if (!expected || expected.length < 4) return;
    const from = expected.slice(0, 2) as Square;
    const to = expected.slice(2, 4) as Square;

    if (hintStep === 0) {
      setHintStep(1);
      setHintSquare(from);
      setCoachText(`💡 Maslahat: ${from.toUpperCase()} katagidagi figurani yuring.`);
    } else {
      setHintStep(2);
      setHintSquare(from);
      setHintArrow([[from, to, 'rgba(245, 166, 35, 0.94)']]);
      setCoachText(`💡 Aniq yurish: ${from.toUpperCase()} → ${to.toUpperCase()}`);
    }
  };

  const handleNextOrFinish = () => {
    if (subView === 'lesson_play') {
      if (taskIdx + 1 < lessonTasks.length) {
        loadTask(lessonTasks, taskIdx + 1, activeLesson);
      } else {
        const updated = markLessonCompleted(activeLesson.id);
        setProgress(updated);
        onProgressChange?.(updated);
        setLessonCompletedModal(true);
      }
    } else if (subView === 'opening_play') {
      const updated = markOpeningCompleted(activeOpening.id);
      setProgress(updated);
      onProgressChange?.(updated);
      setLessonCompletedModal(true);
    }
  };

  const onSquareClick = (square: Square) => {
    if (chStatus !== 'playing' || lessonCompletedModal) return;
    if (selectedSq && legalTargets.some((t) => t.to === square)) {
      handleInteractiveMove(selectedSq, square);
      return;
    }
    const piece = chess.get(square);
    if (piece && piece.color === chess.turn()) {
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

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (lastMoveSq) {
      styles[lastMoveSq.from] = { backgroundColor: 'rgba(205, 210, 106, 0.45)' };
      styles[lastMoveSq.to] = { backgroundColor: 'rgba(205, 210, 106, 0.56)' };
    }
    if (hintSquare) {
      styles[hintSquare] = {
        backgroundColor: 'rgba(245, 166, 35, 0.72)',
        boxShadow: 'inset 0 0 0 3px #f5a623',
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
    return styles;
  }, [lastMoveSq, hintSquare, selectedSq, legalTargets]);

  const boardSize = Math.min(364, window.innerWidth - 24);
  const openingsPercent = Math.round(
    (progress.completedOpenings.length / OPENINGS_52.length) * 100
  );

  // ==================== 1. AUTHENTIC CHESS.COM CONTINUOUS ISOMETRIC ROADMAP ====================
  if (subView === 'roadmap') {
    // 4 -> 3 -> 2 -> 1 bottom-to-top continuous climb just like Chess.com!
    const sectionOrder = [4, 3, 2, 1];
    const currentSecLessons = CORE_LESSONS.filter((l) => l.section === focusedLesson.section);
    const currentSecDone = currentSecLessons.filter((l) =>
      progress.completedLessons.includes(l.id)
    ).length;

    return (
      <div className="learn-shell roadmap-page cc-fullbleed-roadmap">
        {/* Sticky Top Coach Speech Bubble (Chess.com style) */}
        <div className="coach-row cc-sticky-coach">
          <div className="coach-avatar-img-wrap">
            <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
          </div>
          <div className="coach-bubble cc-white-bubble">
            <div className="coach-bubble-head">
              <span className="coach-move-title">
                {focusedLesson.number}. {focusedLesson.title}
              </span>
              <span className="coach-eval-pill pos">10 vazifa</span>
            </div>
            <div className="coach-text">
              {menuSheetOpen
                ? 'O‘rganishni davom ettirish uchun bo‘limlardan birini tanlang:'
                : focusedLesson.summary}
            </div>
          </div>
        </div>

        {/* Continuous Single-List Isometric Path Across All 4 Chapters (80 Lessons) */}
        <div className="cc-continuous-roadmap">
          {sectionOrder.map((secNum) => {
            const secLessons = CORE_LESSONS.filter((l) => l.section === secNum)
              .slice()
              .reverse();
            const secMeta = secLessons[0];
            if (!secMeta) return null;
            const secDone = secLessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;

            return (
              <section
                key={secNum}
                className={`cc-chapter-zone theme-${secMeta.theme}`}
              >
                <div className="cc-ambient-facets" />

                {/* Chapter Banner Header */}
                <div className="cc-chapter-divider">
                  <span className="cc-chapter-pill">
                    {secNum}-bo‘lim • {secMeta.sectionTitle}
                  </span>
                  <small>{secDone}/20 dars</small>
                </div>

                <div className="cc-iso-track">
                  {secLessons.map((ls) => {
                    const isDone = progress.completedLessons.includes(ls.id);
                    const isNext = ls.id === nextCoreLesson.id;
                    const isFocused = ls.id === focusedLesson.id;

                    // Authentic Chess.com diagonal zig-zag based on lesson number
                    const step = (ls.number - 1) % 4;
                    const tilePos =
                      step === 0
                        ? 'col-left'
                        : step === 1
                        ? 'col-center'
                        : step === 2
                        ? 'col-right'
                        : 'col-center';

                    // Large 3D glossy piece on the opposite diagonal flank
                    const show3DPiece = ls.number % 2 === 1;
                    const pieceSide =
                      step === 0
                        ? 'decor-right'
                        : step === 2
                        ? 'decor-left'
                        : ls.number % 4 === 1
                        ? 'decor-right'
                        : 'decor-left';
                    const pieceImg =
                      DECOR_PIECES[(ls.number + secNum) % DECOR_PIECES.length];

                    return (
                      <div
                        key={ls.id}
                        ref={isNext ? nextLessonRef : undefined}
                        className="cc-iso-row"
                      >
                        {show3DPiece && (
                          <img
                            src={pieceImg}
                            alt=""
                            className={`cc-iso-3d-piece ${pieceSide}`}
                            loading="lazy"
                          />
                        )}

                        <div className={`iso-tile-slot ${tilePos}`}>
                          {isNext && (
                            <div className="chesscom-next-bubble">Keyingi</div>
                          )}
                          <button
                            className={`cc-big-iso-tile theme-${ls.theme} ${
                              isDone ? 'done' : ''
                            } ${isNext ? 'is-next' : ''} ${
                              isFocused && !isNext ? 'focused' : ''
                            }`}
                            onClick={() => {
                              if (focusedLessonId === ls.id) {
                                openLessonIntro(ls);
                              } else {
                                setFocusedLessonId(ls.id);
                              }
                            }}
                            aria-label={ls.title}
                          >
                            <span className="cc-big-tile-surface">
                              {isDone ? (
                                <span className="tile-done-check">✓</span>
                              ) : (
                                <img
                                  src={`/learn/icons/icon-${ls.iconKey}.png`}
                                  alt=""
                                  className="cc-big-tile-icon"
                                  loading="lazy"
                                />
                              )}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Floating Section Title + Jump-to-Next Button (Chess.com style) */}
        <div className="cc-floating-chapter-bar">
          <div className="cc-floating-chapter-title">
            {focusedLesson.sectionTitle}
            <span>{currentSecDone}/20</span>
          </div>
          <button
            className="cc-jump-next-btn"
            onClick={() => {
              setFocusedLessonId(nextCoreLesson.id);
              nextLessonRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
            }}
            title="Keyingi darsga qaytish"
          >
            ↓
          </button>
        </div>

        {/* Backdrop & Mundarija Sheet */}
        {menuSheetOpen && (
          <div
            className="pz-sheet-backdrop"
            onClick={() => setMenuSheetOpen(false)}
          />
        )}

        {menuSheetOpen && (
          <div className="pz-sheet-floating">
            <button
              className="pz-sheet-btn"
              onClick={() => {
                setMenuSheetOpen(false);
                onPlayCoach();
              }}
            >
              <img src="/learn/coach.png" alt="" className="sheet-coach-img" />
              <span>Murabbiy bilan o‘ynash</span>
            </button>

            <button
              className="pz-sheet-btn"
              onClick={() => {
                setMenuSheetOpen(false);
                setSubView('openings_grid');
              }}
            >
              <span>Debyut va Himoyalar ({OPENINGS_52.length} ta)</span>
            </button>

            <button
              className="pz-sheet-btn"
              onClick={() => {
                setMenuSheetOpen(false);
                setSubView('library');
              }}
            >
              <span>Darslar kutubxonasi (80 dars)</span>
            </button>
          </div>
        )}

        {/* Fixed Action Bar above Bottom Lobby Nav */}
        <div className="pz-sticky-bar">
          <button
            className="pz-menu-toggle"
            onClick={() => setMenuSheetOpen((v) => !v)}
            title="Mundarija"
          >
            {menuSheetOpen ? <IconCloseX size={22} /> : <IconMenuList size={22} />}
          </button>
          <button
            className="btn-next-green pz-solve-cta"
            onClick={() => openLessonIntro(focusedLesson)}
          >
            <IconPlayTriangle size={16} />
            <span>
              {focusedLesson.id === nextCoreLesson.id
                ? 'Keyingi dars'
                : `${focusedLesson.number}. ${focusedLesson.title}`}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== 2. LESSON INTRO PREVIEW ====================
  if (subView === 'lesson_intro') {
    const previewFen = lessonTasks[0]?.fen || new Chess().fen();
    return (
      <div className="learn-shell">
        <div className="puzzle-topbar glass-panel">
          <button
            className="puzzle-back-pill"
            onClick={() => setSubView('roadmap')}
          >
            ← Ta&apos;lim
          </button>
          <span className="puzzle-elo-chip">
            10 ta vazifa • {activeLesson.minElo}–{activeLesson.maxElo} ELO
          </span>
        </div>

        <div className="coach-row">
          <div className="coach-avatar-img-wrap">
            <img src="/learn/coach.png" alt="Coach" className="coach-avatar-img" />
          </div>
          <div className="coach-bubble">
            <div className="coach-bubble-head">
              <span className="coach-move-title">{activeLesson.title}</span>
            </div>
            <div className="coach-text">{activeLesson.intro}</div>
          </div>
        </div>

        <div
          className="board-glass-frame dimmed-preview"
          style={{ width: boardSize + 8, height: boardSize + 8 }}
        >
          <Chessboard
            boardWidth={boardSize}
            position={previewFen}
            arePiecesDraggable={false}
            customDarkSquareStyle={darkSquareStyle}
            customLightSquareStyle={lightSquareStyle}
            customPieces={customPieces}
          />
        </div>

        <button
          className="btn-primary big-green"
          onClick={() => beginCoreLesson(activeLesson)}
          disabled={loadingTasks}
        >
          {loadingTasks ? '⏳ Vazifalar yuklanmoqda...' : '▶ Start (Boshlash)'}
        </button>
      </div>
    );
  }

  // ==================== 3. 52 OPENINGS GRID ====================
  if (subView === 'openings_grid') {
    const filteredOpenings = OPENINGS_52.filter((op) => {
      if (openingFilter !== 'all' && op.category !== openingFilter) return false;
      if (openingSearch.trim()) {
        const q = openingSearch.toLowerCase();
        return (
          op.title.toLowerCase().includes(q) ||
          op.subtitle.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return (
      <div className="learn-shell">
        <div className="card glass-panel">
          <div className="section-head" style={{ marginBottom: 6 }}>
            <button
              className="puzzle-back-pill"
              onClick={() => setSubView('roadmap')}
            >
              ← Ta&apos;lim
            </button>
            <span className="theme-count-pill">
              {progress.completedOpenings.length} / {OPENINGS_52.length}
            </span>
          </div>

          <div className="openings-header-title">
            ♟ Barcha 52 ta Debyut va Himoyalar
          </div>
          <div className="progress-bar" style={{ margin: '8px 0' }}>
            <div
              className="progress-fill"
              style={{ width: `${openingsPercent}%` }}
            />
          </div>
          <div className="rush-desc" style={{ marginBottom: 8 }}>
            Har bir mashhur debyut va himoyaning asosiy g‘oyalari hamda variantlarini o‘zbek tilida o‘rganing ({openingsPercent}%).
          </div>

          <input
            type="text"
            className="glass-input"
            style={{ width: '100%', marginBottom: 8 }}
            placeholder="Qidirish: Italian, Sicilian, King's Indian..."
            value={openingSearch}
            onChange={(e) => setOpeningSearch(e.target.value)}
          />

          <div className="opening-filter-row">
            {[
              { id: 'all', label: 'Barchasi (52)' },
              { id: 'e4', label: '1.e4' },
              { id: 'd4', label: '1.d4' },
              { id: 'defense', label: 'Himoyalar' },
              { id: 'gambit', label: 'Gambitlar' },
              { id: 'flank', label: 'Qanot' },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`op-filter-chip ${
                  openingFilter === tab.id ? 'active' : ''
                }`}
                onClick={() => setOpeningFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="openings-grid-2">
          {filteredOpenings.map((op) => {
            const isDone = progress.completedOpenings.includes(op.id);
            return (
              <button
                key={op.id}
                className={`opening-card glass-panel ${isDone ? 'done' : ''}`}
                onClick={() => {
                  setActiveOpening(op);
                  setSubView('opening_intro');
                }}
              >
                <MiniBoardPreview fen={op.previewFen} flip={op.side === 'b'} />
                <div className="opening-card-title">
                  {isDone ? '✅ ' : ''}
                  {op.title}
                </div>
                <div className="opening-card-sub">{op.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== 4. OPENING INTRO ====================
  if (subView === 'opening_intro') {
    return (
      <div className="learn-shell">
        <div className="puzzle-topbar glass-panel">
          <button
            className="puzzle-back-pill"
            onClick={() => setSubView('openings_grid')}
          >
            ← 52 Debyut
          </button>
          <span className="puzzle-elo-chip">
            {activeOpening.side === 'w' ? '⬜ Oqlar uchun' : '⬛ Qoralar uchun'}
          </span>
        </div>

        <div className="coach-row">
          <div className="coach-avatar-img-wrap">
            <img src="/learn/coach.png" alt="Coach" className="coach-avatar-img" />
          </div>
          <div className="coach-bubble">
            <div className="coach-bubble-head">
              <span className="coach-move-title">{activeOpening.title}</span>
              <span className="coach-eval-pill pos">{activeOpening.subtitle}</span>
            </div>
            <div className="coach-text">{activeOpening.intro}</div>
          </div>
        </div>

        <div
          className="board-glass-frame dimmed-preview"
          style={{ width: boardSize + 8, height: boardSize + 8 }}
        >
          <Chessboard
            boardWidth={boardSize}
            position={activeOpening.previewFen}
            boardOrientation={activeOpening.side === 'b' ? 'black' : 'white'}
            arePiecesDraggable={false}
            customDarkSquareStyle={darkSquareStyle}
            customLightSquareStyle={lightSquareStyle}
            customPieces={customPieces}
          />
        </div>

        <div className="opening-moves-line glass-panel">
          <strong>Asosiy liniya:</strong> {activeOpening.sanMoves.join(' ')}
        </div>

        <button
          className="btn-primary big-green"
          onClick={() => startOpeningPractice(activeOpening)}
        >
          ▶ Start (Amaliy o‘rganish)
        </button>
      </div>
    );
  }

  // ==================== 5. LESSON LIBRARY (80 LESSONS) ====================
  if (subView === 'library') {
    const sections = [1, 2, 3, 4];
    return (
      <div className="learn-shell">
        <div className="card glass-panel">
          <div className="section-head" style={{ marginBottom: 6 }}>
            <button
              className="puzzle-back-pill"
              onClick={() => setSubView('roadmap')}
            >
              ← Ta&apos;lim
            </button>
            <span className="theme-count-pill">
              {progress.completedLessons.length}/{CORE_LESSONS.length} dars
            </span>
          </div>
          <div className="openings-header-title">
            📚 Darslar kutubxonasi (80 dars • 800 vazifa)
          </div>
        </div>

        {sections.map((secNum) => {
          const secLessons = CORE_LESSONS.filter((l) => l.section === secNum);
          const secTitle = secLessons[0]?.sectionTitle || `${secNum}-bo‘lim`;
          return (
            <div key={secNum} className="card glass-panel">
              <div className="card-title">
                {secNum}-BO‘LIM • {secTitle.toUpperCase()} (20 DARS)
              </div>
              <div className="history-list">
                {secLessons.map((ls) => {
                  const done = progress.completedLessons.includes(ls.id);
                  return (
                    <button
                      key={ls.id}
                      className="history-item"
                      onClick={() => openLessonIntro(ls)}
                    >
                      <div className={`lib-icon-box theme-${ls.theme} ${done ? 'done' : ''}`}>
                        {done ? (
                          '✓'
                        ) : (
                          <img
                            src={`/learn/icons/icon-${ls.iconKey}.png`}
                            alt=""
                            className="lib-png-icon"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="history-info">
                        <div className="history-opp">
                          {ls.number}. {ls.title}
                        </div>
                        <div className="history-sub">
                          10 vazifa ({ls.minElo}–{ls.maxElo} ELO) • {ls.summary}
                        </div>
                      </div>
                      <span className="review-tag">Boshlash ›</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ==================== 6. ACTIVE 10-TASK LESSON / OPENING PLAYER ====================
  const isOpeningMode = subView === 'opening_play';
  const totalSteps = isOpeningMode
    ? activeOpening.notes.length
    : Math.max(1, lessonTasks.length);
  const currentStepDisplay = isOpeningMode
    ? Math.min(totalSteps, Math.floor(openingPly / 2) + 1)
    : taskIdx + 1;
  const completedSteps = isOpeningMode
    ? openingStepDone
      ? totalSteps
      : Math.floor(openingPly / 2)
    : chStatus === 'correct'
    ? taskIdx + 1
    : taskIdx;
  const barPercent = Math.round((completedSteps / Math.max(1, totalSteps)) * 100);
  const isLastStep = isOpeningMode
    ? openingStepDone
    : taskIdx + 1 >= lessonTasks.length;

  const orientation: 'w' | 'b' = isOpeningMode ? activeOpening.side : taskColor;

  return (
    <div className="learn-shell">
      <div className="puzzle-topbar glass-panel">
        <button
          className="puzzle-back-pill"
          onClick={() => {
            clearTimer();
            setSubView(isOpeningMode ? 'openings_grid' : 'roadmap');
          }}
        >
          ← {isOpeningMode ? '52 Debyut' : 'Ta’lim'}
        </button>
        <span className="puzzle-elo-chip">
          {isOpeningMode ? activeOpening.title : activeLesson.title}
        </span>
      </div>

      <div className="coach-row">
        <div className="coach-avatar-img-wrap">
          <img src="/learn/coach.png" alt="Coach" className="coach-avatar-img" />
        </div>
        <div
          className={`coach-bubble ${
            chStatus === 'correct'
              ? 'coach-ok'
              : chStatus === 'wrong'
              ? 'coach-err'
              : ''
          }`}
        >
          <div className="coach-bubble-head">
            <span className="coach-move-title">
              {chStatus === 'correct' && '✅ '}
              {chStatus === 'wrong' && '❌ '}
              {coachTitle}
            </span>
          </div>
          <div className="coach-text">{coachText}</div>
        </div>
      </div>

      <LearnOverlayContext.Provider value={overlay}>
        <div
          className="board-glass-frame"
          style={{ width: boardSize + 8, height: boardSize + 8 }}
        >
          <Chessboard
            boardWidth={boardSize}
            position={chess.fen()}
            boardOrientation={orientation === 'b' ? 'black' : 'white'}
            arePiecesDraggable={chStatus === 'playing' && !lessonCompletedModal}
            onPieceDrop={handleInteractiveMove}
            onSquareClick={onSquareClick}
            customDarkSquareStyle={darkSquareStyle}
            customLightSquareStyle={lightSquareStyle}
            customPieces={customPieces}
            customSquareStyles={customSquareStyles}
            customArrows={hintArrow}
            customSquare={CustomLearnSquare as any}
          />
        </div>
      </LearnOverlayContext.Provider>

      <div className="challenge-progress-card glass-panel">
        <div className="challenge-progress-label">
          <span>
            Topshiriq <strong>{currentStepDisplay}/{totalSteps}</strong>
          </span>
          <span className="challenge-pct">{barPercent}%</span>
        </div>
        <div className="challenge-bar-row">
          <div className="challenge-bar-track">
            <div
              className="challenge-bar-fill"
              style={{ width: `${barPercent}%` }}
            />
          </div>
          <div className={`challenge-end-diamond ${barPercent === 100 ? 'lit' : ''}`}>
            <span>★</span>
          </div>
        </div>
      </div>

      {chStatus === 'correct' ? (
        <button
          className="btn-primary big-green"
          onClick={handleNextOrFinish}
        >
          {isLastStep ? '→ Yakunlash (Finish)' : '→ Keyingi (Next)'}
        </button>
      ) : chStatus === 'wrong' ? (
        <button
          className="btn-retry-red"
          onClick={handleRetryCurrent}
        >
          ↻ Qayta urinish (Retry)
        </button>
      ) : (
        <button className="btn-hint-glass glass-panel" onClick={handleHint}>
          <span>💡</span>
          <span>{hintStep === 0 ? 'Hint (Maslahat)' : 'Aniq strelkani ko‘rsat'}</span>
        </button>
      )}

      {lessonCompletedModal && (
        <div className="modal-backdrop">
          <div className="result-modal glass-panel">
            <div className="result-trophy">🏆</div>
            <h2 className="result-title">
              {isOpeningMode ? 'Debyut o‘zlashtirildi!' : 'Dars yakunlandi!'}
            </h2>
            <p className="result-reason">
              {isOpeningMode ? activeOpening.title : activeLesson.title} •{' '}
              {mistakesInLesson === 0
                ? 'Xatosiz (100%) ✨'
                : `${mistakesInLesson} ta xato bilan yakunlandi`}
            </p>
            <div className="lesson-stars-row">
              <span>⭐</span>
              <span>{mistakesInLesson <= 3 ? '⭐' : '☆'}</span>
              <span>{mistakesInLesson === 0 ? '⭐' : '☆'}</span>
            </div>

            <button
              className="btn-primary big-green"
              onClick={() => {
                setLessonCompletedModal(false);
                if (isOpeningMode) {
                  const idx = OPENINGS_52.findIndex((o) => o.id === activeOpening.id);
                  const nextOp = OPENINGS_52[(idx + 1) % OPENINGS_52.length];
                  setActiveOpening(nextOp);
                  setSubView('opening_intro');
                } else {
                  const idx = CORE_LESSONS.findIndex((l) => l.id === activeLesson.id);
                  const nextLs = CORE_LESSONS[(idx + 1) % CORE_LESSONS.length];
                  setFocusedLessonId(nextLs.id);
                  openLessonIntro(nextLs);
                }
              }}
            >
              ▶ {isOpeningMode ? 'Keyingi debyut' : 'Keyingi dars'}
            </button>
            <button
              className="btn-secondary"
              style={{ marginTop: 8 }}
              onClick={() => {
                setLessonCompletedModal(false);
                setSubView(isOpeningMode ? 'openings_grid' : 'roadmap');
              }}
            >
              ← {isOpeningMode ? '52 Debyutga qaytish' : 'Xaritaga qaytish'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

