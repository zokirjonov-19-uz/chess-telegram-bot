import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import {
  CORE_LESSONS,
  CoreLesson,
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
  | 'openings_grid'
  | 'opening_intro'
  | 'opening_play'
  | 'library'
  | 'lesson_play';

const PIECE_UNICODE: Record<string, string> = {
  wp: '♙',
  wn: '♘',
  wb: '♗',
  wr: '♖',
  wq: '♕',
  wk: '♔',
  bp: '♟',
  bn: '♞',
  bb: '♝',
  br: '♜',
  bq: '♛',
  bk: '♚',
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
    if (flip) {
      return grid.slice().reverse().map((r) => r.slice().reverse());
    }
    return grid;
  }, [fen, flip]);

  return (
    <div className="mini-board-grid">
      {rows.map((row, rIdx) =>
        row.map((piece, cIdx) => {
          const isLight = (rIdx + cIdx) % 2 === 0;
          return (
            <div
              key={`${rIdx}-${cIdx}`}
              className={`mini-sq ${isLight ? 'light' : 'dark'}`}
            >
              {piece && (
                <span
                  className={`mini-piece ${
                    piece.charCodeAt(0) <= 9817 ? 'w' : 'b'
                  }`}
                >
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

  const [activeOpening, setActiveOpening] = useState<OpeningLesson>(OPENINGS_52[0]);
  const [openingFilter, setOpeningFilter] = useState<string>('all');
  const [openingSearch, setOpeningSearch] = useState<string>('');

  const [activeLesson, setActiveLesson] = useState<CoreLesson>(CORE_LESSONS[0]);
  const [lessonStepIdx, setLessonStepIdx] = useState<number>(0);

  const [chess, setChess] = useState<Chess>(() => new Chess());
  const [coachText, setCoachText] = useState<string>('');
  const [hintArrow, setHintArrow] = useState<[Square, Square, string][]>([]);
  const [stepSolved, setStepSolved] = useState<boolean>(false);
  const [lessonFinished, setLessonFinished] = useState<boolean>(false);
  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<Square[]>([]);

  const [openingPly, setOpeningPly] = useState<number>(0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const nextCoreLesson = useMemo(() => {
    return (
      CORE_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) ||
      CORE_LESSONS[0]
    );
  }, [progress.completedLessons]);

  const startCoreLesson = useCallback(
    (lesson: CoreLesson, stepIndex = 0) => {
      clearTimer();
      const st = lesson.steps[stepIndex];
      const b = new Chess(st.fen);
      setActiveLesson(lesson);
      setLessonStepIdx(stepIndex);
      setChess(b);
      setCoachText(st.coach);
      setHintArrow(
        st.arrow
          ? [[st.arrow[0] as Square, st.arrow[1] as Square, 'rgba(131, 204, 82, 0.9)']]
          : []
      );
      setStepSolved(false);
      setLessonFinished(false);
      setSelectedSq(null);
      setLegalTargets([]);
      setMenuSheetOpen(false);
      setSubView('lesson_play');
    },
    [clearTimer]
  );

  const startOpeningPractice = useCallback(
    (op: OpeningLesson) => {
      clearTimer();
      setActiveOpening(op);
      setLessonFinished(false);
      setStepSolved(false);
      setSelectedSq(null);
      setLegalTargets([]);
      setSubView('opening_play');

      const startBoard = new Chess();
      setChess(startBoard);

      if (op.side === 'w') {
        setOpeningPly(0);
        const firstUci = op.moves[0];
        setCoachText(op.notes[0] || `Oqlar uchun ${op.sanMoves[0]} yuring.`);
        setHintArrow([
          [
            firstUci.slice(0, 2) as Square,
            firstUci.slice(2, 4) as Square,
            'rgba(131, 204, 82, 0.92)',
          ],
        ]);
      } else {
        setOpeningPly(0);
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
          setCoachText(op.notes[0] || `Qoralar uchun ${op.sanMoves[1]} yuring.`);
          setHintArrow([
            [
              bUci.slice(0, 2) as Square,
              bUci.slice(2, 4) as Square,
              'rgba(131, 204, 82, 0.92)',
            ],
          ]);
        }, 420);
      }
    },
    [clearTimer]
  );

  const handleInteractiveMove = (from: Square, to: Square): boolean => {
    if (lessonFinished || stepSolved) return false;

    if (subView === 'lesson_play') {
      const st = activeLesson.steps[lessonStepIdx];
      if (!st) return false;
      const expected = st.moveUci;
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
      if (playedUci === expected || (expected.length === 4 && from + to === expected)) {
        setChess(nextBoard);
        setHintArrow([]);
        setSelectedSq(null);
        setLegalTargets([]);
        setStepSolved(true);
        setCoachText('✅ Barakalla! Juda to‘g‘ri yurish.');

        if (lessonStepIdx + 1 >= activeLesson.steps.length) {
          const updated = markLessonCompleted(activeLesson.id);
          setProgress(updated);
          onProgressChange?.(updated);
          setLessonFinished(true);
          setCoachText(`🎉 "${activeLesson.title}" darsi muvaffaqiyatli yakunlandi!`);
        }
        return true;
      }

      setCoachText('❌ Bu yurish kutilmagan edi — yashil strelka bo‘yicha urinib ko‘ring.');
      setSelectedSq(null);
      setLegalTargets([]);
      return false;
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
      if (playedUci !== expected && !(expected.length === 4 && from + to === expected)) {
        setCoachText(
          `❌ Debyut rejasiga ko‘ra ${activeOpening.sanMoves[openingPly]} yurishi kerak — strelkaga qarang.`
        );
        setSelectedSq(null);
        setLegalTargets([]);
        return false;
      }

      setChess(nextBoard);
      setHintArrow([]);
      setSelectedSq(null);
      setLegalTargets([]);

      const nextPly = openingPly + 1;
      if (nextPly >= activeOpening.moves.length) {
        const updated = markOpeningCompleted(activeOpening.id);
        setProgress(updated);
        onProgressChange?.(updated);
        setLessonFinished(true);
        setCoachText(
          `🎉 Ajoyib! "${activeOpening.title}" (${activeOpening.subtitle}) asosiy g‘oyalarini o‘zlashtirdingiz!`
        );
        return true;
      }

      const replyUci = activeOpening.moves[nextPly];
      setCoachText('✅ To‘g‘ri! Raqib javob qaytarmoqda...');
      timerRef.current = window.setTimeout(() => {
        const afterReply = new Chess(nextBoard.fen());
        afterReply.move({
          from: replyUci.slice(0, 2) as Square,
          to: replyUci.slice(2, 4) as Square,
          promotion: replyUci.length === 5 ? replyUci[4] : 'q',
        });
        setChess(afterReply);

        const afterReplyPly = nextPly + 1;
        if (afterReplyPly >= activeOpening.moves.length) {
          const updated = markOpeningCompleted(activeOpening.id);
          setProgress(updated);
          onProgressChange?.(updated);
          setLessonFinished(true);
          setCoachText(
            `🎉 Ajoyib! "${activeOpening.title}" (${activeOpening.subtitle}) asosiy g‘oyalarini o‘zlashtirdingiz!`
          );
        } else {
          setOpeningPly(afterReplyPly);
          const noteIdx = Math.floor(afterReplyPly / 2);
          const nextTargetUci = activeOpening.moves[afterReplyPly];
          setCoachText(
            activeOpening.notes[noteIdx] ||
              `Keyingi asosiy yurish: ${activeOpening.sanMoves[afterReplyPly]}`
          );
          setHintArrow([
            [
              nextTargetUci.slice(0, 2) as Square,
              nextTargetUci.slice(2, 4) as Square,
              'rgba(131, 204, 82, 0.92)',
            ],
          ]);
        }
      }, 420);

      return true;
    }

    return false;
  };

  const onSquareClick = (square: Square) => {
    if (lessonFinished || stepSolved) return;
    if (selectedSq && legalTargets.includes(square)) {
      handleInteractiveMove(selectedSq, square);
      return;
    }
    const piece = chess.get(square);
    if (piece && piece.color === chess.turn()) {
      setSelectedSq(square);
      const moves = chess.moves({ square, verbose: true });
      setLegalTargets(moves.map((m) => m.to as Square));
    } else {
      setSelectedSq(null);
      setLegalTargets([]);
    }
  };

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (selectedSq) {
      styles[selectedSq] = { backgroundColor: 'rgba(255, 235, 80, 0.65)' };
    }
    for (const sq of legalTargets) {
      styles[sq] = {
        ...styles[sq],
        backgroundImage:
          'radial-gradient(circle, rgba(0, 0, 0, 0.28) 23%, transparent 25%)',
      };
    }
    return styles;
  }, [selectedSq, legalTargets]);

  const boardSize = Math.min(364, window.innerWidth - 24);
  const openingsPercent = Math.round(
    (progress.completedOpenings.length / OPENINGS_52.length) * 100
  );

  // ==================== 1. ZIG-ZAG ROADMAP ====================
  if (subView === 'roadmap') {
    const roadmapSlice = CORE_LESSONS.slice(0, 8);
    return (
      <div className="learn-shell">
        <div className="coach-row">
          <div className="coach-avatar">🧑‍🏫</div>
          <div className="coach-bubble">
            <div className="coach-bubble-head">
              <span className="coach-move-title">🎓 Shaxmat Akademiyasi</span>
              <span className="coach-eval-pill pos">
                {progress.completedLessons.length}/{CORE_LESSONS.length}
              </span>
            </div>
            <div className="coach-text">
              {menuSheetOpen
                ? 'O‘rganishni davom ettirish uchun ayni vaqti! Bo‘limlardan birini tanlang:'
                : `Keyingi dars: ${nextCoreLesson.title} — ${nextCoreLesson.summary}`}
            </div>
          </div>
        </div>

        <div className="zigzag-path glass-panel">
          <div className="zigzag-decor top-right">♜</div>
          <div className="zigzag-decor mid-left">♟</div>
          <div className="zigzag-decor bot-right">♞</div>

          {roadmapSlice.map((ls, idx) => {
            const isDone = progress.completedLessons.includes(ls.id);
            const isNext = ls.id === nextCoreLesson.id;
            const offsetClass = idx % 2 === 0 ? 'stone-left' : 'stone-right';

            return (
              <div key={ls.id} className={`zigzag-row ${offsetClass}`}>
                <button
                  className={`stone-diamond ${isDone ? 'done' : ''} ${
                    isNext ? 'next' : ''
                  }`}
                  onClick={() => startCoreLesson(ls, 0)}
                >
                  {isNext && <span className="stone-next-tag">Keyingi</span>}
                  <span className="stone-icon">{isDone ? '✓' : ls.icon}</span>
                </button>
                <span className="stone-caption">{ls.title}</span>
              </div>
            );
          })}

          <div className="chapter-banner-title">
            O‘yin asoslari ({progress.completedLessons.length}/{CORE_LESSONS.length})
          </div>
        </div>

        {/* Mundarija bosilganda ochiladigan Chess.com uslubidagi menyu */}
        {menuSheetOpen && (
          <div className="learn-sheet glass-panel">
            <button
              className="learn-sheet-btn"
              onClick={() => {
                setMenuSheetOpen(false);
                onPlayCoach();
              }}
            >
              <span>🧑‍🏫</span>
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
              <span>♟</span>
              <div>
                <strong>Debyut va Himoyalarni o‘rganish (52 ta)</strong>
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
              <span>📚</span>
              <div>
                <strong>Darslar kutubxonasi ({CORE_LESSONS.length} ta)</strong>
                <small>Barcha 5 ta bob va taktik darslar mundarijasi</small>
              </div>
            </button>
          </div>
        )}

        <div className="learn-bottom-bar">
          <button
            className="learn-menu-toggle"
            onClick={() => setMenuSheetOpen((v) => !v)}
            title="Mundarija"
          >
            {menuSheetOpen ? '✕' : '☰'}
          </button>
          <button
            className="btn-next-green"
            onClick={() => startCoreLesson(nextCoreLesson, 0)}
          >
            ▶ Keyingi dars
          </button>
        </div>
      </div>
    );
  }

  // ==================== 2. 52 TA DEBYUT VA HIMOYA DARSLIKLARI ====================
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
                <MiniBoardPreview
                  fen={op.previewFen}
                  flip={op.side === 'b'}
                />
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

  // ==================== 3. DEBYUT KIRISH EKRANI ====================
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
          className="board-glass-frame"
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

  // ==================== 4. DARSLAR KUTUBXONASI ====================
  if (subView === 'library') {
    const chapters = [1, 2, 3, 4, 5];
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

        {chapters.map((chNum) => {
          const chLessons = CORE_LESSONS.filter((l) => l.chapter === chNum);
          const chTitle = chLessons[0]?.chapterTitle || `${chNum}-bob`;
          return (
            <div key={chNum} className="card glass-panel">
              <div className="card-title">
                {chNum}-BOB • {chTitle.toUpperCase()}
              </div>
              <div className="history-list">
                {chLessons.map((ls) => {
                  const done = progress.completedLessons.includes(ls.id);
                  return (
                    <button
                      key={ls.id}
                      className="history-item"
                      onClick={() => startCoreLesson(ls, 0)}
                    >
                      <div className={`outcome-dot ${done ? 'win' : 'draw'}`}>
                        {done ? '✓' : ls.icon}
                      </div>
                      <div className="history-info">
                        <div className="history-opp">{ls.title}</div>
                        <div className="history-sub">{ls.summary}</div>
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

  // ==================== 5. INTERAKTIV DARS / DEBYUT MASHQI ====================
  const isOpeningMode = subView === 'opening_play';
  const orientation: 'w' | 'b' = isOpeningMode
    ? activeOpening.side
    : (activeLesson.steps[lessonStepIdx]?.fen.split(' ')[1] as 'w' | 'b') || 'w';

  return (
    <div className="learn-shell">
      <div className="puzzle-topbar glass-panel">
        <button
          className="puzzle-back-pill"
          onClick={() =>
            setSubView(isOpeningMode ? 'openings_grid' : 'roadmap')
          }
        >
          ← {isOpeningMode ? '52 Debyut' : 'Ta’lim'}
        </button>
        <span className="puzzle-elo-chip">
          {isOpeningMode
            ? activeOpening.title
            : `Bosqich ${lessonStepIdx + 1}/${activeLesson.steps.length}`}
        </span>
      </div>

      <div className="coach-row">
        <div className="coach-avatar">🧑‍🏫</div>
        <div className="coach-bubble">
          <div className="coach-bubble-head">
            <span className="coach-move-title">
              {isOpeningMode ? activeOpening.title : activeLesson.title}
            </span>
          </div>
          <div className="coach-text">{coachText}</div>
        </div>
      </div>

      <div
        className="board-glass-frame"
        style={{ width: boardSize + 8, height: boardSize + 8 }}
      >
        <Chessboard
          boardWidth={boardSize}
          position={chess.fen()}
          boardOrientation={orientation === 'b' ? 'black' : 'white'}
          arePiecesDraggable={!lessonFinished && !stepSolved}
          onPieceDrop={handleInteractiveMove}
          onSquareClick={onSquareClick}
          customDarkSquareStyle={{ backgroundColor: '#769656' }}
          customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
          customSquareStyles={customSquareStyles}
          customArrows={hintArrow}
        />
      </div>

      {lessonFinished ? (
        <div className="puzzle-controls">
          <button
            className="btn-primary big-green"
            onClick={() => {
              if (isOpeningMode) {
                const idx = OPENINGS_52.findIndex((o) => o.id === activeOpening.id);
                const nextOp = OPENINGS_52[(idx + 1) % OPENINGS_52.length];
                setActiveOpening(nextOp);
                setSubView('opening_intro');
              } else {
                const idx = CORE_LESSONS.findIndex((l) => l.id === activeLesson.id);
                const nextLs = CORE_LESSONS[(idx + 1) % CORE_LESSONS.length];
                startCoreLesson(nextLs, 0);
              }
            }}
          >
            ▶ {isOpeningMode ? 'Keyingi debyut' : 'Keyingi dars'}
          </button>
          <button
            className="btn-secondary"
            onClick={() =>
              isOpeningMode
                ? startOpeningPractice(activeOpening)
                : startCoreLesson(activeLesson, 0)
            }
          >
            🔄 Qayta mashq qilish
          </button>
        </div>
      ) : stepSolved && !isOpeningMode ? (
        <button
          className="btn-primary big-green"
          onClick={() => startCoreLesson(activeLesson, lessonStepIdx + 1)}
        >
          ▶ Keyingi bosqich
        </button>
      ) : (
        <button
          className="btn-secondary"
          onClick={() =>
            isOpeningMode
              ? startOpeningPractice(activeOpening)
              : startCoreLesson(activeLesson, lessonStepIdx)
          }
        >
          🔄 Qayta urinish
        </button>
      )}
    </div>
  );
};

