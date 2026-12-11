import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Chess, PieceSymbol, Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { StockfishEngine } from '../engine/stockfishEngine';
import {
  classifyMove,
  EngineEval,
  MoveRating,
} from '../engine/moveClassifier';
import { EvalBar } from './EvalBar';
import { useChessTheme } from '../utils/themeManager';
import { MoveBadge, BADGE_META } from './MoveBadge';
import {
  IconBestStar,
  IconPlayTriangle,
  IconRetrySpin,
  IconStatsBars,
} from './ChessIcons';
import { playSoundForMove, playWrongSound, playSuccessSound } from '../utils/chessSounds';

export interface AnalyzedMove {
  ply: number;
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  from: Square;
  to: Square;
  captured?: PieceSymbol;
  isCheck: boolean;
  isCheckmate: boolean;
  fenBefore: string;
  fenAfter: string;
  bestMoveUci: string;
  bestMoveSan: string;
  rating: MoveRating;
  evalWhiteCp: number;
  mateWhite?: number;
  cpLoss: number;
  coachTitle: string;
  coachExplanation: string;
}

export interface GameReviewProps {
  pgn: string;
  whiteName: string;
  blackName: string;
  onShareToChat?: (data: {
    whiteAccuracy: number;
    blackAccuracy: number;
    brilliants: number;
    greats: number;
    blunders: number;
  }) => void;
  onRematch: () => void;
}

const RATING_UZ_TITLE: Record<MoveRating, string> = {
  brilliant: 'brilliant yurish!!',
  great: 'ajoyib yurish!',
  best: 'eng yaxshi yurish',
  excellent: 'a’lo yurish',
  good: 'yaxshi yurish',
  book: 'nazariy debyut yurishi',
  inaccuracy: 'kichik noaniqlik',
  mistake: 'xato (Mistake)',
  miss: 'boy berilgan imkoniyat (Miss)',
  blunder: 'qo‘pol xato (Blunder)',
};

const PIECE_UZ: Record<PieceSymbol, string> = {
  p: 'piyoda',
  n: 'ot',
  b: 'fil',
  r: 'ruh',
  q: 'farzin',
  k: 'shoh',
};

function uciToSan(fen: string, uci: string): string {
  if (!uci || uci.length < 4) return '';
  try {
    const tmp = new Chess(fen);
    const mv = tmp.move({
      from: uci.slice(0, 2) as Square,
      to: uci.slice(2, 4) as Square,
      promotion: uci.length === 5 ? uci[4] : 'q',
    });
    return mv ? mv.san : uci;
  } catch {
    return uci;
  }
}

function buildReviewExplanation(opts: {
  san: string;
  rating: MoveRating;
  bestMoveSan: string;
  bestMoveUci: string;
  fenBefore: string;
  fenAfter: string;
  captured?: PieceSymbol;
  isCheck: boolean;
  isCheckmate: boolean;
  cpLoss: number;
}): string {
  const { san, rating, bestMoveSan, bestMoveUci, fenBefore, captured, isCheck, isCheckmate, cpLoss } = opts;

  // Inspect what the best move would have done
  let bestCaptures: PieceSymbol | undefined;
  let bestGivesMate = false;
  let bestGivesCheck = false;
  if (bestMoveUci && bestMoveUci.length >= 4) {
    try {
      const sim = new Chess(fenBefore);
      const bmv = sim.move({
        from: bestMoveUci.slice(0, 2) as Square,
        to: bestMoveUci.slice(2, 4) as Square,
        promotion: bestMoveUci.length === 5 ? bestMoveUci[4] : 'q',
      });
      if (bmv) {
        bestCaptures = bmv.captured;
        bestGivesMate = sim.isCheckmate();
        bestGivesCheck = sim.inCheck();
      }
    } catch {
      // ignore
    }
  }

  if (isCheckmate) {
    return `${san} bilan chiroyli mat qo‘yildi! O‘yin hal qiluvchi zarba bilan yakunlandi.`;
  }

  switch (rating) {
    case 'book':
      return `Zo‘r! Markazni nazorat qilish va figuralarni rivojlantirish uchun sinalgan nazariy yurish.`;
    case 'brilliant':
      return `Aql bovar qilmas topilma! ${san} yurishi kutilmagan taktik zarba bilan pozitsiyani butunlay o‘zgartirdi.`;
    case 'great':
      return `Pozitsiyadagi yagona eng kuchli yurishni topdingiz! ${san} tashabbusni to‘liq qo‘lga kiritdi.`;
    case 'best':
      if (captured) {
        return `Eng kuchli yurish! ${san} bilan raqib ${PIECE_UZ[captured]}sini o‘z vaqtida yutib oldingiz.`;
      }
      if (isCheck) {
        return `Eng aniq yurish — ${san} bilan raqib shohiga kuchli bosim o‘tkazdingiz.`;
      }
      return `Ajoyib tanlov! ${san} pozitsiyangizni maksimal darajada mustahkamladi va raqibni himoyalanishga majbur qildi.`;
    case 'excellent':
      return `Juda kuchli yurish. ${bestMoveSan && bestMoveSan !== san ? `${bestMoveSan} biroz aniqroq edi, lekin ${san} ham juda yaxshi.` : 'Rejangiz to‘g‘ri yo‘nalishda.'}`;
    case 'good':
      return `Ishonchli yurish. ${bestMoveSan && bestMoveSan !== san ? `Yanada faolroq variant ${bestMoveSan} bo‘lar edi.` : ''}`;
    case 'inaccuracy':
      if (bestCaptures) {
        return `Kichik noaniqlik. Bu yerda ${bestMoveSan} bilan raqib ${PIECE_UZ[bestCaptures]}sini yutib olish kuchliroq edi.`;
      }
      return `Yomon emas, lekin ${bestMoveSan || 'boshqa yurish'} pozitsiyada ko‘proq ustunlik berar edi.`;
    case 'miss':
      if (bestGivesMate) {
        return `Muhim imkoniyat boy berildi! ${bestMoveSan} yurishi matga olib borar edi.`;
      }
      if (bestCaptures) {
        return `Bepul figura yutish imkoniyati qo‘ldan chiqdi! ${bestMoveSan} bilan raqib ${PIECE_UZ[bestCaptures]}sini olish mumkin edi.`;
      }
      return `Kuchli taktik imkoniyat boy berildi. Eng yaxshi yurish ${bestMoveSan} edi — yashil strelkaga qarang.`;
    case 'mistake':
      if (bestGivesMate) {
        return `Xato yurish! ${san} o‘rniga ${bestMoveSan} yurilganda raqib shohiga hal qiluvchi mat hujumi boshlanar edi.`;
      }
      if (bestCaptures) {
        return `Xato! Raqibning ${PIECE_UZ[bestCaptures]}sini ${bestMoveSan} bilan yutib olish yoki himoyani mustahkamlash kerak edi.`;
      }
      if (bestGivesCheck) {
        return `Bu yurish raqibga nafas olish imkonini berdi. ${bestMoveSan} bilan shoh berib tashabbusni saqlash to‘g‘ri edi.`;
      }
      return `Bu yurish pozitsiyani zaiflashtirdi (${(cpLoss / 100).toFixed(1)} piyoda yo‘qotildi). To‘g‘ri yurish: ${bestMoveSan || 'boshqa variant'}.`;
    case 'blunder':
      if (bestGivesMate) {
        return `Qo‘pol xato! ${san} g‘alabani qo‘ldan chiqardi — ${bestMoveSan} bilan o‘yinni hal qilish mumkin edi.`;
      }
      if (bestCaptures) {
        return `Ehtiyot bo‘ling! ${san} material yo‘qotishga olib keldi. To‘g‘ri yurish ${bestMoveSan} bilan ${PIECE_UZ[bestCaptures]}ni olish edi.`;
      }
      return `Jiddiy xato (Blunder)! ${san} raqibga katta ustunlik yoki bepul figura qoldirdi. Eng to‘g‘ri yurish ${bestMoveSan || 'himoya'} edi.`;
    default:
      return `${san} yurildi.`;
  }
}

function calcAccuracyFromLosses(losses: number[]): number {
  if (losses.length === 0) return 100;
  let sum = 0;
  for (const loss of losses) {
    const capped = Math.max(0, Math.min(800, loss));
    const moveAcc = 103.1668 * Math.exp(-0.004354 * capped) - 3.1669;
    sum += Math.max(0, Math.min(100, moveAcc));
  }
  return Math.round((sum / losses.length) * 10) / 10;
}

function formatEvalPill(cp: number, mate?: number): string {
  if (mate !== undefined) {
    return `${mate > 0 ? '+' : '-'}M${Math.abs(mate)}`;
  }
  const pawns = cp / 100;
  return `${pawns >= 0 ? '+' : ''}${pawns.toFixed(2)}`;
}

interface ReviewOverlayState {
  badgeSquare?: Square;
  badgeRating?: MoveRating;
  retrySquare?: Square;
  retryKind?: 'ok' | 'err';
}

const ReviewOverlayContext = createContext<ReviewOverlayState>({});

const CustomReviewSquare = React.forwardRef<HTMLDivElement, any>(
  ({ square, children, style }, ref) => {
    const ov = useContext(ReviewOverlayContext);
    return (
      <div ref={ref} style={{ ...style, position: 'relative' }}>
        {children}
        {ov.badgeSquare === square && ov.badgeRating && (
          <MoveBadge type={ov.badgeRating} size={22} />
        )}
        {ov.retrySquare === square && ov.retryKind === 'ok' && (
          <div className="puzzle-sq-badge ok">✓</div>
        )}
        {ov.retrySquare === square && ov.retryKind === 'err' && (
          <div className="puzzle-sq-badge err">✕</div>
        )}
      </div>
    );
  }
);

export const GameReview: React.FC<GameReviewProps> = ({
  pgn,
  whiteName,
  blackName,
  onShareToChat,
  onRematch,
}) => {
  const [analyzing, setAnalyzing] = useState<boolean>(true);
  const { darkSquareStyle, lightSquareStyle, customPieces } = useChessTheme();
  const [progressPct, setProgressPct] = useState<number>(0);
  const [moves, setMoves] = useState<AnalyzedMove[]>([]);
  const [viewMode, setViewMode] = useState<'summary' | 'moves'>('summary');
  const [activeIdx, setActiveIdx] = useState<number>(0);

  // Chess.com interactive review modes: "Show Best" & "Retry"
  const [showBestPreview, setShowBestPreview] = useState<boolean>(false);
  const [retryActive, setRetryActive] = useState<boolean>(false);
  const [retryFen, setRetryFen] = useState<string>('');
  const [retryFeedback, setRetryFeedback] = useState<string>('');
  const [retryOverlay, setRetryOverlay] = useState<{ sq?: Square; kind?: 'ok' | 'err' }>({});
  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<{ to: Square; isCapture: boolean }[]>([]);

  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setAnalyzing(true);
    setProgressPct(0);
    setMoves([]);
    setViewMode('summary');
    setActiveIdx(0);

    const runAnalysis = async () => {
      const parser = new Chess();
      try {
        parser.loadPgn(pgn);
      } catch {
        setAnalyzing(false);
        return;
      }

      const verboseHistory = parser.history({ verbose: true });
      if (verboseHistory.length === 0) {
        setAnalyzing(false);
        return;
      }

      const engine = new StockfishEngine();
      const analyzed: AnalyzedMove[] = [];
      const sim = new Chess();

      try {
        let prevEval = await engine.evaluatePosition(sim.fen(), 10);

        for (let i = 0; i < verboseHistory.length; i++) {
          if (cancelled) break;

          const mv = verboseHistory[i];
          const fenBefore = sim.fen();
          const playedUci = mv.from + mv.to + (mv.promotion || '');
          const applied = sim.move({
            from: mv.from,
            to: mv.to,
            promotion: mv.promotion || 'q',
          });
          const fenAfter = sim.fen();
          const openingLine = sim.history().join(' ');

          let nextEval;
          if (sim.isCheckmate()) {
            nextEval = { bestMove: { uci: '', mate: -1 } };
          } else if (sim.isDraw() || sim.isStalemate()) {
            nextEval = { bestMove: { uci: '', cp: 0 } };
          } else {
            nextEval = await engine.evaluatePosition(fenAfter, 10);
          }

          if (cancelled) break;

          const bestBefore: EngineEval = prevEval.bestMove ?? { uci: playedUci, cp: 0 };
          const afterBest: EngineEval = nextEval.bestMove ?? { uci: '', cp: 0 };
          const evalAfterPlayed: EngineEval = {
            uci: afterBest.uci,
            cp: afterBest.cp !== undefined ? -afterBest.cp : undefined,
            mate: afterBest.mate !== undefined ? -afterBest.mate : undefined,
          };

          const rating = classifyMove({
            fenBefore,
            playedUci,
            bestMove: bestBefore,
            secondBestMove: prevEval.secondBestMove,
            evalAfterPlayed,
            openingLine,
            plyIndex: i,
          });

          const beforeCp =
            bestBefore.mate !== undefined
              ? bestBefore.mate > 0
                ? 1000
                : -1000
              : bestBefore.cp ?? 0;
          const afterCp =
            evalAfterPlayed.mate !== undefined
              ? evalAfterPlayed.mate > 0
                ? 1000
                : -1000
              : evalAfterPlayed.cp ?? 0;
          const cpLoss = Math.max(0, beforeCp - afterCp);

          const whiteCp = mv.color === 'w' ? afterCp : -afterCp;
          const whiteMate =
            evalAfterPlayed.mate !== undefined
              ? mv.color === 'w'
                ? evalAfterPlayed.mate
                : -evalAfterPlayed.mate
              : undefined;

          const bestMoveUci = bestBefore.uci || playedUci;
          const bestMoveSan = uciToSan(fenBefore, bestMoveUci);

          analyzed.push({
            ply: i,
            moveNumber: Math.floor(i / 2) + 1,
            color: mv.color,
            san: applied.san,
            from: mv.from as Square,
            to: mv.to as Square,
            captured: applied.captured,
            isCheck: sim.inCheck(),
            isCheckmate: sim.isCheckmate(),
            fenBefore,
            fenAfter,
            bestMoveUci,
            bestMoveSan,
            rating,
            evalWhiteCp: whiteCp,
            mateWhite: whiteMate,
            cpLoss,
            coachTitle: `${applied.san} — ${RATING_UZ_TITLE[rating]}`,
            coachExplanation: buildReviewExplanation({
              san: applied.san,
              rating,
              bestMoveSan,
              bestMoveUci,
              fenBefore,
              fenAfter,
              captured: applied.captured,
              isCheck: sim.inCheck(),
              isCheckmate: sim.isCheckmate(),
              cpLoss,
            }),
          });

          prevEval = nextEval;
          setProgressPct(Math.round(((i + 1) / verboseHistory.length) * 100));
        }

        if (!cancelled) {
          setMoves(analyzed);
          setAnalyzing(false);
        }
      } finally {
        engine.terminate();
      }
    };

    runAnalysis();
    return () => {
      cancelled = true;
    };
  }, [pgn]);

  const summary = useMemo(() => {
    const wLosses: number[] = [];
    const bLosses: number[] = [];
    const counts: Record<MoveRating, { w: number; b: number }> = {
      brilliant: { w: 0, b: 0 },
      great: { w: 0, b: 0 },
      best: { w: 0, b: 0 },
      excellent: { w: 0, b: 0 },
      good: { w: 0, b: 0 },
      book: { w: 0, b: 0 },
      inaccuracy: { w: 0, b: 0 },
      mistake: { w: 0, b: 0 },
      miss: { w: 0, b: 0 },
      blunder: { w: 0, b: 0 },
    };

    for (const m of moves) {
      counts[m.rating][m.color] += 1;
      if (m.color === 'w') wLosses.push(m.cpLoss);
      else bLosses.push(m.cpLoss);
    }

    return {
      whiteAccuracy: calcAccuracyFromLosses(wLosses),
      blackAccuracy: calcAccuracyFromLosses(bLosses),
      counts,
      brilliants: counts.brilliant.w + counts.brilliant.b,
      greats: counts.great.w + counts.great.b,
      blunders: counts.blunder.w + counts.blunder.b,
    };
  }, [moves]);

  const activeMove: AnalyzedMove | undefined = moves[activeIdx];

  const selectMove = useCallback(
    (idx: number) => {
      if (moves.length === 0) return;
      const clamped = Math.max(0, Math.min(moves.length - 1, idx));
      setActiveIdx(clamped);
      setShowBestPreview(false);
      setRetryActive(false);
      setRetryFeedback('');
      setRetryOverlay({});
      setSelectedSq(null);
      setLegalTargets([]);
      const target = moves[clamped];
      if (target) {
        playSoundForMove({
          captured: target.captured,
          san: target.san,
          isCheck: target.isCheck,
          isCheckmate: target.isCheckmate,
        });
      }
    },
    [moves]
  );

  useEffect(() => {
    if (viewMode === 'moves' && stripRef.current) {
      const activeEl = stripRef.current.querySelector('.move-pill.active') as HTMLElement | null;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [activeIdx, viewMode]);

  const enterRetryMode = () => {
    if (!activeMove) return;
    setShowBestPreview(false);
    setRetryActive(true);
    setRetryFen(activeMove.fenBefore);
    setRetryOverlay({});
    setSelectedSq(null);
    setLegalTargets([]);
    setRetryFeedback(
      `${activeMove.color === 'w' ? 'Oqlar' : 'Qoralar'} uchun bundan kuchliroq yurishni toping!`
    );
  };

  const tryRetryMove = (from: Square, to: Square): boolean => {
    if (!retryActive || !activeMove) return false;
    const sim = new Chess(retryFen);
    let mv;
    try {
      mv = sim.move({ from, to, promotion: 'q' });
    } catch {
      return false;
    }
    if (!mv) return false;

    const playedUci = from + to + (mv.promotion || '');
    const bestUci = activeMove.bestMoveUci;
    const isBest =
      playedUci === bestUci || (bestUci.length === 4 && from + to === bestUci) || sim.isCheckmate();

    setSelectedSq(null);
    setLegalTargets([]);

    if (isBest) {
      setRetryFen(sim.fen());
      setRetryOverlay({ sq: to, kind: 'ok' });
      setRetryFeedback(`Barakalla! ${mv.san} — aynan eng kuchli yurish edi!`);
      playSuccessSound();
      return true;
    }

    setRetryOverlay({ sq: to, kind: 'err' });
    setRetryFeedback(
      `${mv.san} eng kuchli emas. Yana urinib ko‘ring yoki "Eng yaxshi" tugmasini bosing.`
    );
    playWrongSound();
    return false;
  };

  const onRetrySquareClick = (sq: Square) => {
    if (!retryActive || !activeMove) return;
    if (selectedSq && legalTargets.some((t) => t.to === sq)) {
      tryRetryMove(selectedSq, sq);
      return;
    }
    const board = new Chess(retryFen);
    const piece = board.get(sq);
    if (piece && piece.color === board.turn()) {
      setSelectedSq(sq);
      const mvs = board.moves({ square: sq, verbose: true });
      setLegalTargets(
        mvs.map((m) => ({ to: m.to as Square, isCapture: Boolean(m.captured) }))
      );
    } else {
      setSelectedSq(null);
      setLegalTargets([]);
    }
  };

  // Compute displayed FEN & arrows
  const { displayedFen, arrows, squareStyles, overlayState } = useMemo(() => {
    if (!activeMove) {
      return {
        displayedFen: new Chess().fen(),
        arrows: [] as [Square, Square, string][],
        squareStyles: {} as Record<string, React.CSSProperties>,
        overlayState: {} as ReviewOverlayState,
      };
    }

    if (retryActive) {
      const styles: Record<string, React.CSSProperties> = {};
      if (selectedSq) styles[selectedSq] = { backgroundColor: 'rgba(255, 235, 80, 0.65)' };
      for (const t of legalTargets) {
        styles[t.to] = {
          ...styles[t.to],
          backgroundImage: t.isCapture
            ? 'radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.36) 60%, rgba(0, 0, 0, 0.36) 74%, transparent 76%)'
            : 'radial-gradient(circle, rgba(0, 0, 0, 0.28) 23%, transparent 25%)',
        };
      }
      return {
        displayedFen: retryFen,
        arrows: [] as [Square, Square, string][],
        squareStyles: styles,
        overlayState: {
          retrySquare: retryOverlay.sq,
          retryKind: retryOverlay.kind,
        },
      };
    }

    if (showBestPreview && activeMove.bestMoveUci.length >= 4) {
      const sim = new Chess(activeMove.fenBefore);
      const bFrom = activeMove.bestMoveUci.slice(0, 2) as Square;
      const bTo = activeMove.bestMoveUci.slice(2, 4) as Square;
      const bPromo = activeMove.bestMoveUci.length === 5 ? activeMove.bestMoveUci[4] : 'q';
      try {
        sim.move({ from: bFrom, to: bTo, promotion: bPromo });
      } catch {
        // ignore
      }
      return {
        displayedFen: sim.fen(),
        arrows: [[bFrom, bTo, 'rgba(131, 204, 82, 0.94)']] as [Square, Square, string][],
        squareStyles: {
          [bFrom]: { backgroundColor: 'rgba(131, 204, 82, 0.45)' },
          [bTo]: { backgroundColor: 'rgba(131, 204, 82, 0.58)' },
        },
        overlayState: {
          badgeSquare: bTo,
          badgeRating: 'best' as MoveRating,
        },
      };
    }

    const tint = BADGE_META[activeMove.rating].squareTint;
    const isErrorMove =
      activeMove.rating === 'blunder' ||
      activeMove.rating === 'mistake' ||
      activeMove.rating === 'miss' ||
      activeMove.rating === 'inaccuracy';

    const bestArrow: [Square, Square, string][] =
      isErrorMove && activeMove.bestMoveUci.length >= 4
        ? [
            [
              activeMove.bestMoveUci.slice(0, 2) as Square,
              activeMove.bestMoveUci.slice(2, 4) as Square,
              'rgba(131, 204, 82, 0.9)',
            ],
          ]
        : [];

    return {
      displayedFen: activeMove.fenAfter,
      arrows: bestArrow,
      squareStyles: {
        [activeMove.from]: { backgroundColor: tint },
        [activeMove.to]: { backgroundColor: tint },
      },
      overlayState: {
        badgeSquare: activeMove.to,
        badgeRating: activeMove.rating,
      },
    };
  }, [activeMove, retryActive, retryFen, retryOverlay, selectedSq, legalTargets, showBestPreview]);

  const boardSize = Math.min(364, window.innerWidth - 24);

  // ==================== LOADING STATE ====================
  if (analyzing) {
    return (
      <div className="setup-screen rv-loading-card">
        <div className="coach-row">
          <div className="coach-avatar-img-wrap">
            <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
          </div>
          <div className="coach-bubble cc-white-bubble">
            <div className="coach-move-title">Game Review tayyorlanmoqda...</div>
            <div className="coach-text">
              Stockfish har bir yurishni tahlil qilib, xatolar va eng kuchli variantlarni aniqlamoqda ({progressPct}%).
            </div>
          </div>
        </div>
        <div className="rv-progress-bar">
          <div className="rv-progress-fill" style={{ width: `${Math.max(6, progressPct)}%` }} />
        </div>
      </div>
    );
  }

  if (moves.length === 0) {
    return (
      <div className="setup-screen">
        <div className="card glass-panel" style={{ textAlign: 'center', padding: 20 }}>
          <p>Tahlil qilish uchun yurishlar topilmadi.</p>
          <button className="btn-primary big-green" onClick={onRematch}>
            Yangi o‘yin boshlash
          </button>
        </div>
      </div>
    );
  }

  // ==================== 1. CHESS.COM SUMMARY VIEW ====================
  if (viewMode === 'summary') {
    const graphPoints = moves.map((m, i) => {
      const x = moves.length > 1 ? (i / (moves.length - 1)) * 300 : 150;
      const clamped = Math.max(-600, Math.min(600, m.evalWhiteCp));
      const y = 40 - (clamped / 600) * 36;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const areaPath = `M 0,40 L ${graphPoints.join(' L ')} L 300,40 Z`;

    const summaryRows: { key: MoveRating; label: string }[] = [
      { key: 'brilliant', label: 'Brilliant' },
      { key: 'great', label: 'Ajoyib' },
      { key: 'best', label: 'Eng yaxshi' },
      { key: 'excellent', label: 'A’lo' },
      { key: 'good', label: 'Yaxshi' },
      { key: 'book', label: 'Debyut' },
      { key: 'inaccuracy', label: 'Noaniqlik' },
      { key: 'mistake', label: 'Xato' },
      { key: 'miss', label: 'Boy berilgan' },
      { key: 'blunder', label: 'Qo‘pol xato' },
    ];

    return (
      <div className="setup-screen rv-summary-screen">
        {/* Coach Overview Bubble */}
        <div className="coach-row">
          <div className="coach-avatar-img-wrap">
            <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
          </div>
          <div className="coach-bubble cc-white-bubble">
            <div className="coach-text">
              {summary.whiteAccuracy >= 80
                ? 'Juda aniq o‘yin! Keling, hal qiluvchi yurishlarni birga ko‘rib chiqamiz.'
                : summary.blunders > 0
                ? `O‘yinda ${summary.blunders} ta qo‘pol xato bo‘ldi — tahlilda ularning to‘g‘ri yechimini ko‘rsataman!`
                : 'Qiziqarli partiya bo‘ldi! Har bir yurishni bosqichma-bosqich tahlil qilamiz.'}
            </div>
          </div>
        </div>

        {/* Advantage Eval Graph */}
        <div className="rv-graph-card cc-dark-card">
          <svg viewBox="0 0 300 80" preserveAspectRatio="none" className="rv-graph-svg">
            <rect x="0" y="0" width="300" height="80" fill="#181b21" />
            <line x1="0" y1="40" x2="300" y2="40" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
            <path d={areaPath} fill="rgba(241, 245, 249, 0.85)" />
          </svg>
        </div>

        {/* Players & Accuracy */}
        <div className="rv-acc-card cc-dark-card">
          <div className="rv-acc-names">
            <span className="rv-player-col white">{whiteName}</span>
            <span className="rv-vs-lbl">Aniqlik</span>
            <span className="rv-player-col black">{blackName}</span>
          </div>
          <div className="rv-acc-boxes">
            <div className="rv-acc-score white">{summary.whiteAccuracy}%</div>
            <div className="rv-acc-score black">{summary.blackAccuracy}%</div>
          </div>

          <div className="rv-breakdown-list">
            {summaryRows.map((row) => {
              const wVal = summary.counts[row.key].w;
              const bVal = summary.counts[row.key].b;
              return (
                <div key={row.key} className="rv-breakdown-row">
                  <span className="rv-bd-label">{row.label}</span>
                  <span className="rv-bd-num">{wVal}</span>
                  <span className="rv-bd-icon">
                    <MoveBadge type={row.key} size={18} inline />
                  </span>
                  <span className="rv-bd-num">{bVal}</span>
                </div>
              );
            })}
          </div>
        </div>

        <button
          className="btn-primary big-green cc-play-cta"
          onClick={() => {
            setViewMode('moves');
            selectMove(0);
          }}
        >
          <IconPlayTriangle size={17} />
          <span>Tahlilni boshlash (Continue Review)</span>
        </button>

        <div className="bottom-btn-row">
          {onShareToChat && (
            <button
              className="btn-secondary"
              onClick={() =>
                onShareToChat({
                  whiteAccuracy: summary.whiteAccuracy,
                  blackAccuracy: summary.blackAccuracy,
                  brilliants: summary.brilliants,
                  greats: summary.greats,
                  blunders: summary.blunders,
                })
              }
            >
              Chatga ulashish
            </button>
          )}
          <button className="btn-secondary" onClick={onRematch}>
            Qayta o‘ynash
          </button>
        </div>
      </div>
    );
  }

  // ==================== 2. MOVE-BY-MOVE INTERACTIVE COACH REVIEW ====================
  const isErrorMove =
    activeMove &&
    (activeMove.rating === 'blunder' ||
      activeMove.rating === 'mistake' ||
      activeMove.rating === 'miss' ||
      activeMove.rating === 'inaccuracy');

  return (
    <div className="play-container rv-moves-screen">
      {/* Coach Detailed Explanation Bubble (Exact Chess.com video_1.mp4 layout!) */}
      {activeMove && (
        <div className="coach-row">
          <div className="coach-avatar-img-wrap">
            <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
          </div>
          <div className="coach-bubble cc-white-bubble">
            <div className="coach-bubble-head">
              <span className="rv-coach-title-wrap">
                <MoveBadge
                  type={showBestPreview ? 'best' : activeMove.rating}
                  size={18}
                  inline
                />
                <span className="coach-move-title">
                  {retryActive
                    ? 'Qayta urinish'
                    : showBestPreview
                    ? `${activeMove.bestMoveSan} — eng yaxshi yurish`
                    : activeMove.coachTitle}
                </span>
              </span>
              <span
                className={`coach-eval-pill ${
                  activeMove.evalWhiteCp >= 0 ? 'pos' : 'neg'
                }`}
              >
                {formatEvalPill(activeMove.evalWhiteCp, activeMove.mateWhite)}
              </span>
            </div>
            <div className="coach-text">
              {retryActive
                ? retryFeedback
                : showBestPreview
                ? `Eng kuchli variant ${activeMove.bestMoveSan} (${activeMove.bestMoveUci.slice(0, 2).toUpperCase()} → ${activeMove.bestMoveUci.slice(2, 4).toUpperCase()}) edi.`
                : activeMove.coachExplanation}
            </div>
          </div>
        </div>
      )}

      {activeMove && (
        <EvalBar
          evalWhiteCp={activeMove.evalWhiteCp}
          mateIn={activeMove.mateWhite}
          orientation="horizontal"
        />
      )}

      {/* Interactive Review Board */}
      <ReviewOverlayContext.Provider value={overlayState}>
        <div
          className="board-glass-frame"
          style={{ width: boardSize + 8, height: boardSize + 8 }}
        >
          <Chessboard
            boardWidth={boardSize}
            position={displayedFen}
            arePiecesDraggable={retryActive}
            onPieceDrop={tryRetryMove}
            onSquareClick={onRetrySquareClick}
            customDarkSquareStyle={darkSquareStyle}
            customLightSquareStyle={lightSquareStyle}
            customPieces={customPieces}
            customSquareStyles={squareStyles}
            customArrows={arrows}
            customSquare={CustomReviewSquare as any}
          />
        </div>
      </ReviewOverlayContext.Provider>

      {/* Scrollable Move Strip */}
      <div className="move-strip-wrap glass-panel">
        <button
          className="strip-nav-btn"
          onClick={() => selectMove(activeIdx - 1)}
          disabled={activeIdx === 0}
        >
          ◀
        </button>
        <div className="move-strip" ref={stripRef}>
          {moves.map((m, idx) => (
            <button
              key={m.ply}
              className={`move-pill ${idx === activeIdx ? 'active' : ''}`}
              onClick={() => selectMove(idx)}
            >
              <span className="move-num">
                {m.color === 'w' ? `${m.moveNumber}.` : ''}
              </span>
              <MoveBadge type={m.rating} size={15} inline />
              <span>{m.san}</span>
            </button>
          ))}
        </div>
        <button
          className="strip-nav-btn"
          onClick={() => selectMove(activeIdx + 1)}
          disabled={activeIdx >= moves.length - 1}
        >
          ▶
        </button>
      </div>

      {/* Chess.com Bottom Review Toolbar: [Xulosa] [Eng yaxshi] [Qayta] [ Keyingi ] */}
      <div className="rv-bottom-bar">
        <button
          className="rv-tool-btn"
          onClick={() => setViewMode('summary')}
          title="Umumiy xulosa"
        >
          <IconStatsBars size={20} />
          <small>Xulosa</small>
        </button>

        <button
          className={`rv-tool-btn ${showBestPreview ? 'active' : ''}`}
          onClick={() => {
            setRetryActive(false);
            setShowBestPreview((v) => !v);
          }}
          title="Eng yaxshi yurishni ko‘rish"
        >
          <IconBestStar size={20} />
          <small>Eng yaxshi</small>
        </button>

        {isErrorMove && (
          <button
            className={`rv-tool-btn ${retryActive ? 'active' : ''}`}
            onClick={enterRetryMode}
            title="To‘g‘ri yurishni o‘zingiz toping"
          >
            <IconRetrySpin size={20} />
            <small>Qayta</small>
          </button>
        )}

        <button
          className="btn-primary big-green rv-next-btn"
          onClick={() => {
            if (activeIdx >= moves.length - 1) {
              setViewMode('summary');
            } else {
              selectMove(activeIdx + 1);
            }
          }}
        >
          <span>{activeIdx >= moves.length - 1 ? 'Xulosa' : 'Keyingi'}</span>
        </button>
      </div>
    </div>
  );
};

