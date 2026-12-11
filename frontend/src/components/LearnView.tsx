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
  LessonIconType,
  OPENINGS_52,
  OpeningLesson,
} from '../data/learnData';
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

const LessonSvgIcon: React.FC<{ type: LessonIconType | 'check' }> = ({ type }) => {
  switch (type) {
    case 'check':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'rook':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="currentColor">
          <path d="M5 3h3v3h2.5V3h3v3H16V3h3v6l-2 2v7l2 2v2H5v-2l2-2v-7L5 9V3z" />
        </svg>
      );
    case 'knight':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="currentColor">
          <path d="M19 20H5v-2h14v2zm-2-3H7c0-3 2-5 4-6.5L8.5 11 7 9.5 11.5 4c1 0 2.5.4 3.5 1.5l1.5-.5.5 2c1.5 1.5 2 4.5 1.5 7.5L17 17z" />
        </svg>
      );
    case 'capture':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
          <circle cx="12" cy="12" r="6" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="currentColor">
          <path d="M3 18h18v2H3v-2zm0-2L5 7l4.5 4L12 5l2.5 6L19 7l2 9H3z" />
        </svg>
      );
    case 'castle':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="currentColor">
          <path d="M4 19h16v2H4v-2zm2-2V8h3V5h2v3h2V5h2v3h3v9h-4v-4h-4v4H6z" />
        </svg>
      );
    case 'scale':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v17M5 20h14M4 8l8-2 8 2M4 8l-2 5h6L6 8m14 0l-2 5h6l-2-5" />
        </svg>
      );
    case 'target':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="currentColor">
          <path d="M12 2L4 5v6c0 5.2 3.4 10 8 11 4.6-1 8-5.8 8-11V5l-8-3z" />
        </svg>
      );
    case 'fork':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20v-7m0 0L6 6m6 7l6-7M5 9V5h4M15 5h4v4" />
        </svg>
      );
    case 'pin':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M4 20L20 4" />
          <circle cx="8" cy="16" r="2.2" fill="currentColor" />
          <circle cx="16" cy="8" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="currentColor">
          <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
        </svg>
      );
    case 'trophy':
      return (
        <svg viewBox="0 0 24 24" className="stone-svg" fill="currentColor">
          <path d="M6 3h12v3h3v3c0 2.2-1.8 4-4 4h-.5A6 6 0 0113 15.9V18h4v2H7v-2h4v-2.1A6 6 0 017.5 13H7c-2.2 0-4-1.8-4-4V6h3V3zm-1 5v1a2 2 0 002 2V8H5zm14 0h-2v3a2 2 0 002-2V8z" />
        </svg>
      );
  }
};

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
  const [subView, setSubView] = useState<LearnSubView>('roadmap');
  const [menuSheetOpen, setMenuSheetOpen] = useState<boolean>(false);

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

  const [activeLesson, setActiveLesson] = useState<CoreLesson>(CORE_LESSONS[0]);
  const [chIdx, setChIdx] = useState<number>(0);
  const [chStatus, setChStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
  const [lessonCompletedModal, setLessonCompletedModal] = useState<boolean>(false);
  const [mistakesInLesson, setMistakesInLesson] = useState<number>(0);

  const [activeOpening, setActiveOpening] = useState<OpeningLesson>(OPENINGS_52[0]);
  const [openingFilter, setOpeningFilter] = useState<string>('all');
  const [openingSearch, setOpeningSearch] = useState<string>('');
  const [openingPly, setOpeningPly] = useState<number>(0);
  const [openingStepDone, setOpeningStepDone] = useState<boolean>(false);

  const [chess, setChess] = useState<Chess>(() => new Chess());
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

  const loadChallenge = useCallback(
    (lesson: CoreLesson, index: number) => {
      clearTimer();
      const ch = lesson.challenges[index];
      const b = new Chess(ch.fen);
      setActiveLesson(lesson);
      setChIdx(index);
      setChess(b);
      setChStatus('playing');
      setOverlay({});
      setSelectedSq(null);
      setLegalTargets([]);
      setHintStep(0);
      setHintSquare(null);
      setCoachTitle(b.turn() === 'w' ? '⬜ Oqlar yuradi' : '⬛ Qoralar yuradi');
      setCoachText(ch.coach);

      if (ch.showArrow && ch.moveUci.length >= 4) {
        setHintArrow([
          [
            ch.moveUci.slice(0, 2) as Square,
            ch.moveUci.slice(2, 4) as Square,
            'rgba(245, 166, 35, 0.92)',
          ],
        ]);
      } else {
        setHintArrow([]);
      }
    },
    [clearTimer]
  );

  const openLessonIntro = (lesson: CoreLesson) => {
    setActiveLesson(lesson);
    setMenuSheetOpen(false);
    setLessonCompletedModal(false);
    setSubView('lesson_intro');
  };

  const beginCoreLesson = (lesson: CoreLesson) => {
    setMistakesInLesson(0);
    setLessonCompletedModal(false);
    setSubView('lesson_play');
    loadChallenge(lesson, 0);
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
      const ch = activeLesson.challenges[chIdx];
      if (!ch) return false;
      const expected = ch.moveUci;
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
      setHintArrow([]);
      setHintSquare(null);
      setSelectedSq(null);
      setLegalTargets([]);

      if (isMatch) {
        setChStatus('correct');
        setOverlay({ badgeSquare: to, badgeKind: 'correct' });
        setCoachTitle(`${mv.san} to‘g‘ri!`);
        setCoachText(
          chIdx + 1 >= activeLesson.challenges.length
            ? 'Tabriklaymiz! Barcha topshiriqlarni muvaffaqiyatli bajardingiz!'
            : 'Barakalla! Keyingi topshiriqqa o‘ting.'
        );
        return true;
      }

      setMistakesInLesson((m) => m + 1);
      setChStatus('wrong');
      setOverlay({ badgeSquare: to, badgeKind: 'wrong' });
      setCoachTitle(`${mv.san} noto‘g‘ri`);
      setCoachText(ch.wrongHint);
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
        afterReply.move({
          from: replyUci.slice(0, 2) as Square,
          to: replyUci.slice(2, 4) as Square,
          promotion: replyUci.length === 5 ? replyUci[4] : 'q',
        });
        setChess(afterReply);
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
      loadChallenge(activeLesson, chIdx);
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
    const expected =
      subView === 'lesson_play'
        ? activeLesson.challenges[chIdx]?.moveUci
        : activeOpening.moves[openingPly];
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
      if (chIdx + 1 < activeLesson.challenges.length) {
        loadChallenge(activeLesson, chIdx + 1);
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
  }, [hintSquare, selectedSq, legalTargets]);

  const boardSize = Math.min(364, window.innerWidth - 24);
  const openingsPercent = Math.round(
    (progress.completedOpenings.length / OPENINGS_52.length) * 100
  );

  // ==================== 1. ISOMETRIC STEPPING-STONE ROADMAP ====================
  if (subView === 'roadmap') {
    const sections = [1, 2, 3, 4];
    return (
      <div className="learn-shell roadmap-page">
        <div className="coach-row">
          <div className="coach-avatar">🧑‍🏫</div>
          <div className="coach-bubble">
            <div className="coach-bubble-head">
              <span className="coach-move-title">{focusedLesson.title}</span>
              <span className="coach-eval-pill pos">
                {focusedLesson.challenges.length} topshiriq
              </span>
            </div>
            <div className="coach-text">
              {menuSheetOpen
                ? 'O‘rganishni davom ettirish uchun ayni vaqti! Bo‘limlardan birini tanlang:'
                : focusedLesson.summary}
            </div>
          </div>
        </div>

        <div className="iso-map-container">
          {sections.map((secNum) => {
            const secLessons = CORE_LESSONS.filter((l) => l.section === secNum);
            const secMeta = secLessons[0];
            if (!secMeta) return null;
            const secDone = secLessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;

            return (
              <div key={secNum} className={`iso-section theme-${secMeta.theme}`}>
                <div className="iso-section-head">
                  <span className="iso-section-badge">{secNum}-BO‘LIM</span>
                  <span className="iso-section-title">{secMeta.sectionTitle}</span>
                  <span className="iso-section-count">
                    {secDone}/{secLessons.length}
                  </span>
                </div>

                <div className="iso-track">
                  {secLessons.map((ls, idx) => {
                    const isDone = progress.completedLessons.includes(ls.id);
                    const isNext = ls.id === nextCoreLesson.id;
                    const isFocused = ls.id === focusedLesson.id;
                    const posClass =
                      idx % 3 === 0
                        ? 'pos-center'
                        : idx % 3 === 1
                        ? 'pos-right'
                        : 'pos-left';

                    return (
                      <div key={ls.id} className={`iso-node-row ${posClass}`}>
                        <button
                          className={`iso-diamond theme-${ls.theme} ${
                            isDone ? 'done' : ''
                          } ${isNext ? 'is-next' : ''} ${
                            isFocused ? 'focused' : ''
                          }`}
                          onClick={() => {
                            if (focusedLessonId === ls.id) {
                              openLessonIntro(ls);
                            } else {
                              setFocusedLessonId(ls.id);
                            }
                          }}
                        >
                          {isNext && <span className="iso-next-pill">Keyingi</span>}
                          <div className="iso-diamond-inner">
                            <LessonSvgIcon type={isDone ? 'check' : ls.iconType} />
                          </div>
                        </button>
                        <div className="iso-node-label">{ls.title}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {menuSheetOpen && (
          <div className="learn-sheet-floating glass-panel">
            <button
              className="learn-sheet-btn"
              onClick={() => {
                setMenuSheetOpen(false);
                onPlayCoach();
              }}
            >
              <span className="sheet-ico">🧑‍🏫</span>
              <div>
                <strong>Murabbiy bilan o‘ynash (Play Coach)</strong>
                <small>Jonli tahlil va maslahatlar bilan o‘yin</small>
              </div>
            </button>

            <button
              className="learn-sheet-btn highlight"
              onClick={() => {
                setMenuSheetOpen(false);
                setSubView('openings_grid');
              }}
            >
              <span className="sheet-ico">♟</span>
              <div>
                <strong>Debyut va Himoyalar ({OPENINGS_52.length} ta)</strong>
                <small>Italian Game, King&apos;s Indian, Sicilian va boshqalar</small>
              </div>
            </button>

            <button
              className="learn-sheet-btn"
              onClick={() => {
                setMenuSheetOpen(false);
                setSubView('library');
              }}
            >
              <span className="sheet-ico">📚</span>
              <div>
                <strong>Darslar kutubxonasi ({CORE_LESSONS.length} ta dars)</strong>
                <small>Jami 74 ta interaktiv topshiriq</small>
              </div>
            </button>
          </div>
        )}

        <div className="learn-sticky-bar">
          <button
            className="learn-menu-toggle"
            onClick={() => setMenuSheetOpen((v) => !v)}
            title="Mundarija"
          >
            {menuSheetOpen ? '✕' : '☰'}
          </button>
          <button
            className="btn-next-green"
            onClick={() => openLessonIntro(focusedLesson)}
          >
            {focusedLesson.id === nextCoreLesson.id
              ? `▶ Keyingi dars`
              : `▶ Boshlash: ${focusedLesson.title}`}
          </button>
        </div>
      </div>
    );
  }

  // ==================== 2. LESSON INTRO PREVIEW ====================
  if (subView === 'lesson_intro') {
    const firstFen = activeLesson.challenges[0]?.fen || new Chess().fen();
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
            {activeLesson.challenges.length} ta topshiriq
          </span>
        </div>

        <div className="coach-row">
          <div className="coach-avatar">🧑‍🏫</div>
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
            position={firstFen}
            arePiecesDraggable={false}
            customDarkSquareStyle={{ backgroundColor: '#769656' }}
            customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
          />
        </div>

        <button
          className="btn-primary big-green"
          onClick={() => beginCoreLesson(activeLesson)}
        >
          ▶ Start (Boshlash)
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
          <div className="coach-avatar">🧑‍🏫</div>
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
            customDarkSquareStyle={{ backgroundColor: '#769656' }}
            customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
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

  // ==================== 5. LESSON LIBRARY ====================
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
          <div className="openings-header-title">📚 Darslar kutubxonasi</div>
        </div>

        {sections.map((secNum) => {
          const secLessons = CORE_LESSONS.filter((l) => l.section === secNum);
          const secTitle = secLessons[0]?.sectionTitle || `${secNum}-bo‘lim`;
          return (
            <div key={secNum} className="card glass-panel">
              <div className="card-title">
                {secNum}-BO‘LIM • {secTitle.toUpperCase()}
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
                        <LessonSvgIcon type={done ? 'check' : ls.iconType} />
                      </div>
                      <div className="history-info">
                        <div className="history-opp">{ls.title}</div>
                        <div className="history-sub">
                          {ls.challenges.length} ta topshiriq • {ls.summary}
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

  // ==================== 6. ACTIVE MULTI-CHALLENGE PLAYER ====================
  const isOpeningMode = subView === 'opening_play';
  const totalSteps = isOpeningMode
    ? activeOpening.notes.length
    : activeLesson.challenges.length;
  const currentStepDisplay = isOpeningMode
    ? Math.min(totalSteps, Math.floor(openingPly / 2) + 1)
    : chIdx + 1;
  const completedSteps = isOpeningMode
    ? openingStepDone
      ? totalSteps
      : Math.floor(openingPly / 2)
    : chStatus === 'correct'
    ? chIdx + 1
    : chIdx;
  const barPercent = Math.round((completedSteps / Math.max(1, totalSteps)) * 100);
  const isLastStep = isOpeningMode
    ? openingStepDone
    : chIdx + 1 >= activeLesson.challenges.length;

  const orientation: 'w' | 'b' = isOpeningMode
    ? activeOpening.side
    : (activeLesson.challenges[chIdx]?.fen.split(' ')[1] as 'w' | 'b') || 'w';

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
        <div className="coach-avatar">🧑‍🏫</div>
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
            customDarkSquareStyle={{ backgroundColor: '#769656' }}
            customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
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
              <span>{mistakesInLesson <= 2 ? '⭐' : '☆'}</span>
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

