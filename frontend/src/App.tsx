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
import { useChessSocket, IncomingMove } from './hooks/useChessSocket';
import { GameReview } from './components/GameReview';
import { PuzzlesView } from './components/PuzzlesView';
import { LearnView } from './components/LearnView';
import { loadLearnProgress, LearnProgress } from './utils/learnStorage';
import { loadPuzzleProfile, PuzzleProfile } from './utils/puzzleStorage';
import { EvalBar } from './components/EvalBar';
import { MoveBadge, BADGE_META } from './components/MoveBadge';
import { StockfishEngine, BotDifficulty, PositionEval } from './engine/stockfishEngine';
import {
  classifyMove,
  EngineEval,
  MoveRating,
} from './engine/moveClassifier';
import {
  SavedGameRecord,
  loadGameHistory,
  saveGameToHistory,
  deleteGameFromHistory,
  clearGameHistory,
  computeStats,
  formatShortDate,
} from './utils/gameHistory';

const ADMIN_TG_ID = 7559431670;

type AppScreen = 'home' | 'bot_setup' | 'friend_setup' | 'puzzles' | 'learn' | 'history' | 'play' | 'review';

interface TimePreset {
  id: string;
  label: string;
  group: 'none' | 'bullet' | 'blitz' | 'rapid';
  initialSec: number;
  incrementSec: number;
}

const TIME_PRESETS: TimePreset[] = [
  { id: 'none', label: 'No Timer', group: 'none', initialSec: 0, incrementSec: 0 },
  { id: '1+0', label: '1 min', group: 'bullet', initialSec: 60, incrementSec: 0 },
  { id: '1+1', label: '1 + 1', group: 'bullet', initialSec: 60, incrementSec: 1 },
  { id: '2+1', label: '2 + 1', group: 'bullet', initialSec: 120, incrementSec: 1 },
  { id: '3+2', label: '3 + 2', group: 'blitz', initialSec: 180, incrementSec: 2 },
  { id: '5+0', label: '5 min', group: 'blitz', initialSec: 300, incrementSec: 0 },
  { id: '5+5', label: '5 + 5', group: 'blitz', initialSec: 300, incrementSec: 5 },
  { id: '10+0', label: '10 min', group: 'rapid', initialSec: 600, incrementSec: 0 },
  { id: '15+10', label: '15 + 10', group: 'rapid', initialSec: 900, incrementSec: 10 },
  { id: '30+0', label: '30 min', group: 'rapid', initialSec: 1800, incrementSec: 0 },
];

const DIFFICULTY_LABELS: { id: BotDifficulty; name: string; elo: string; avatar: string; tagline: string }[] = [
  { id: 'easy', name: 'Oson', elo: '600', avatar: '🙂', tagline: 'Yangi boshlovchilar uchun' },
  { id: 'medium', name: 'O‘rtacha', elo: '1100', avatar: '😎', tagline: 'Havaskor o‘yinchilar uchun' },
  { id: 'hard', name: 'Qiyin', elo: '1600', avatar: '🧠', tagline: 'Kuchli taktik raqib' },
  { id: 'master', name: 'Master', elo: '2400', avatar: '👑', tagline: 'Stockfish to‘liq kuchi' },
];

const PIECE_VAL: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

interface BoardOverlayState {
  badgeSquare?: Square;
  badgeRating?: MoveRating;
  winnerKingSquare?: Square;
  loserKingSquare?: Square;
  loserKind?: 'timeout' | 'checkmate' | 'resign';
}

const BoardOverlayContext = createContext<BoardOverlayState>({});

const CustomLiveSquare = React.forwardRef<HTMLDivElement, any>(
  ({ square, children, style }, ref) => {
    const overlay = useContext(BoardOverlayContext);
    return (
      <div ref={ref} style={{ ...style, position: 'relative' }}>
        {children}
        {overlay.badgeSquare === square && overlay.badgeRating && (
          <MoveBadge type={overlay.badgeRating} size={22} />
        )}
        {overlay.winnerKingSquare === square && (
          <div className="king-end-badge win">👑</div>
        )}
        {overlay.loserKingSquare === square && (
          <div className="king-end-badge lose">
            {overlay.loserKind === 'timeout' ? '⏱' : '#'}
          </div>
        )}
      </div>
    );
  }
);

function generateRoomCode(): string {
  return Math.random().toString(36).substring(2, 10);
}

function findKingSquare(chess: Chess, color: 'w' | 'b'): Square | undefined {
  const board = chess.board();
  for (const row of board) {
    for (const cell of row) {
      if (cell && cell.type === 'k' && cell.color === color) {
        return cell.square;
      }
    }
  }
  return undefined;
}

function getMaterialDiff(chess: Chess): number {
  let score = 0;
  for (const row of chess.board()) {
    for (const cell of row) {
      if (!cell) continue;
      score += cell.color === 'w' ? PIECE_VAL[cell.type] : -PIECE_VAL[cell.type];
    }
  }
  return score;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  if (safe < 10) {
    return `${mins}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
  }
  const wholeSec = Math.floor(rem);
  return `${mins}:${wholeSec < 10 ? '0' : ''}${wholeSec}`;
}

interface GameResultState {
  winner: 'w' | 'b' | 'draw';
  title: string;
  reason: string;
  kind: 'checkmate' | 'timeout' | 'resign' | 'draw';
}

interface LiveMoveBadgeRecord {
  ply: number;
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  from: Square;
  to: Square;
  fenAfter: string;
  rating?: MoveRating;
  evalWhiteCp?: number;
  mateWhite?: number;
}

interface ReviewContextState {
  pgn: string;
  whiteName: string;
  blackName: string;
  winnerTitle: string;
  returnTo: AppScreen;
}

export default function App() {
  const initialUrlRoom = new URLSearchParams(window.location.search).get('room')?.trim() || '';
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  const tgUserName = tgUser?.first_name || 'Siz';
  const tgUserId = Number(tgUser?.id || 0);
  const isAdmin = tgUserId === ADMIN_TG_ID;

  // Taklif havolasi (?room=...) bilan kirilsa darhol o'yinga kiradi; aks holda Bosh sahifa (Home)
  const [screen, setScreen] = useState<AppScreen>(initialUrlRoom ? 'play' : 'home');
  const [gameMode, setGameMode] = useState<'bot' | 'friend'>(
    initialUrlRoom ? 'friend' : 'bot'
  );
  const [roomId, setRoomId] = useState<string>(() => initialUrlRoom || generateRoomCode());
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');

  // Bot & Vaqt sozlamalari
  const [botLevel, setBotLevel] = useState<BotDifficulty>('medium');
  const [colorChoice, setColorChoice] = useState<'w' | 'b' | 'random'>('w');
  const [playerBotColor, setPlayerBotColor] = useState<'w' | 'b'>('w');
  const [timePresetId, setTimePresetId] = useState<string>('5+0');
  const [liveEvalEnabled, setLiveEvalEnabled] = useState<boolean>(true);

  // O'yinlar tarixi (localStorage)
  const [savedGames, setSavedGames] = useState<SavedGameRecord[]>(() => loadGameHistory());
  const [puzzleProfile, setPuzzleProfile] = useState<PuzzleProfile>(() => loadPuzzleProfile());
  const [learnProgress, setLearnProgress] = useState<LearnProgress>(() => loadLearnProgress());
  const [reviewContext, setReviewContext] = useState<ReviewContextState | null>(null);
  const savedSessionIdsRef = useRef<Set<number>>(new Set());

  // Admin Auto-Play holati (faqat Admin ID: 7559431670 uchun)
  const [autoPlayEnabled, setAutoPlayEnabled] = useState<boolean>(false);
  const [isAutoThinking, setIsAutoThinking] = useState<boolean>(false);

  const selectedTimePreset = useMemo(
    () => TIME_PRESETS.find((t) => t.id === timePresetId) || TIME_PRESETS[0],
    [timePresetId]
  );

  const [game, setGame] = useState(() => new Chess());
  const gameRef = useRef<Chess>(game);
  gameRef.current = game;

  const [gameResult, setGameResult] = useState<GameResultState | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);

  const [showResignDrawModal, setShowResignDrawModal] = useState(false);
  const [incomingDrawFrom, setIncomingDrawFrom] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [viewPly, setViewPly] = useState<number | null>(null);
  const moveStripRef = useRef<HTMLDivElement | null>(null);

  const [whiteTime, setWhiteTime] = useState<number>(300);
  const [blackTime, setBlackTime] = useState<number>(300);

  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<
    { to: Square; isCapture: boolean }[]
  >([]);
  const [hintArrow, setHintArrow] = useState<[Square, Square, string][]>([]);

  const [liveEvalWhiteCp, setLiveEvalWhiteCp] = useState<number>(0);
  const [liveMateWhite, setLiveMateWhite] = useState<number | undefined>(undefined);
  const [liveBadges, setLiveBadges] = useState<LiveMoveBadgeRecord[]>([]);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const botEngineRef = useRef<StockfishEngine | null>(null);
  const evalEngineRef = useRef<StockfishEngine | null>(null);
  const autoEngineRef = useRef<StockfishEngine | null>(null);

  const gameSessionRef = useRef<number>(1);
  const evalCacheRef = useRef<Map<string, PositionEval>>(new Map());

  const showToast = useCallback((text: string) => {
    setToastMsg(text);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === text ? null : cur));
    }, 2600);
  }, []);

  useEffect(() => {
    botEngineRef.current = new StockfishEngine();
    evalEngineRef.current = new StockfishEngine();
    return () => {
      botEngineRef.current?.terminate();
      evalEngineRef.current?.terminate();
      autoEngineRef.current?.terminate();
    };
  }, []);

  useEffect(() => {
    if (viewPly === null && moveStripRef.current) {
      moveStripRef.current.scrollLeft = moveStripRef.current.scrollWidth;
    }
  }, [liveBadges.length, viewPly]);

  const finishGame = useCallback((res: GameResultState) => {
    setGameResult(res);
    setShowResultModal(true);
    setShowResignDrawModal(false);
    setIncomingDrawFrom(null);
    setSelectedSquare(null);
    setLegalTargets([]);
    setHintArrow([]);
  }, []);

  const checkChessGameOver = useCallback(
    (chessInstance: Chess) => {
      if (chessInstance.isCheckmate()) {
        const winner: 'w' | 'b' = chessInstance.turn() === 'w' ? 'b' : 'w';
        finishGame({
          winner,
          title: winner === 'w' ? 'Oqlar g‘alaba qozondi!' : 'Qoralar g‘alaba qozondi!',
          reason: 'Mat (Checkmate)',
          kind: 'checkmate',
        });
      } else if (chessInstance.isStalemate()) {
        finishGame({
          winner: 'draw',
          title: 'Durang!',
          reason: 'Pat (Stalemate)',
          kind: 'draw',
        });
      } else if (chessInstance.isDraw()) {
        finishGame({
          winner: 'draw',
          title: 'Durang!',
          reason: 'Material yetishmasligi yoki takrorlanish',
          kind: 'draw',
        });
      }
    },
    [finishGame]
  );

  // Vaqt tugashini kuzatish
  useEffect(() => {
    if (
      screen !== 'play' ||
      gameResult !== null ||
      selectedTimePreset.initialSec === 0 ||
      game.history().length === 0
    ) {
      return;
    }
    if (whiteTime <= 0) {
      finishGame({
        winner: 'b',
        title: 'Qoralar g‘alaba qozondi!',
        reason: 'Oqlarning vaqti tugadi',
        kind: 'timeout',
      });
    } else if (blackTime <= 0) {
      finishGame({
        winner: 'w',
        title: 'Oqlar g‘alaba qozondi!',
        reason: 'Qoralarning vaqti tugadi',
        kind: 'timeout',
      });
    }
  }, [screen, whiteTime, blackTime, gameResult, selectedTimePreset, game, finishGame]);

  const evaluateMoveInQueue = useCallback(
    async (
      sessionId: number,
      fenBefore: string,
      fenAfter: string,
      playedUci: string,
      moverColor: 'w' | 'b',
      plyIndex: number,
      openingLine: string
    ) => {
      if (!liveEvalEnabled) return;

      if (!evalEngineRef.current) {
        evalEngineRef.current = new StockfishEngine();
      }
      const engine = evalEngineRef.current;

      const getCachedOrEval = async (fen: string): Promise<PositionEval> => {
        const cached = evalCacheRef.current.get(fen);
        if (cached) return cached;

        const tmp = new Chess(fen);
        if (tmp.isCheckmate()) {
          const val: PositionEval = { bestMove: { uci: '', mate: -1 } };
          evalCacheRef.current.set(fen, val);
          return val;
        }
        if (tmp.isDraw() || tmp.isStalemate()) {
          const val: PositionEval = { bestMove: { uci: '', cp: 0 } };
          evalCacheRef.current.set(fen, val);
          return val;
        }

        const res = await engine.evaluatePosition(fen, 10);
        evalCacheRef.current.set(fen, res);
        return res;
      };

      try {
        const beforeRes = await getCachedOrEval(fenBefore);
        if (sessionId !== gameSessionRef.current) return;

        const afterRes = await getCachedOrEval(fenAfter);
        if (sessionId !== gameSessionRef.current) return;

        const afterBest: EngineEval = afterRes.bestMove ?? { uci: '', cp: 0 };
        const evalAfterPlayed: EngineEval = {
          uci: afterBest.uci,
          cp: afterBest.cp !== undefined ? -afterBest.cp : undefined,
          mate: afterBest.mate !== undefined ? -afterBest.mate : undefined,
        };

        const bestMove = beforeRes.bestMove ?? { uci: playedUci, cp: 0 };
        const rating = classifyMove({
          fenBefore,
          playedUci,
          bestMove,
          secondBestMove: beforeRes.secondBestMove,
          evalAfterPlayed,
          openingLine,
          plyIndex,
        });

        const rawCp =
          evalAfterPlayed.mate !== undefined
            ? evalAfterPlayed.mate > 0
              ? 1000
              : -1000
            : evalAfterPlayed.cp ?? 0;

        const whiteCp = moverColor === 'w' ? rawCp : -rawCp;
        const whiteMate =
          evalAfterPlayed.mate !== undefined
            ? moverColor === 'w'
              ? evalAfterPlayed.mate
              : -evalAfterPlayed.mate
            : undefined;

        setLiveEvalWhiteCp(whiteCp);
        setLiveMateWhite(whiteMate);
        setLiveBadges((prev) =>
          prev.map((item) =>
            item.ply === plyIndex
              ? { ...item, rating, evalWhiteCp: whiteCp, mateWhite: whiteMate }
              : item
          )
        );
      } catch {
        // ignore
      }
    },
    [liveEvalEnabled]
  );

  const applyMoveToGame = useCallback(
    (
      prevGame: Chess,
      from: Square,
      to: Square,
      promotion = 'q'
    ): { next: Chess; san: string; color: 'w' | 'b' } | null => {
      const fenBefore = prevGame.fen();
      const next = new Chess();
      next.loadPgn(prevGame.pgn());

      try {
        const move = next.move({ from, to, promotion });
        if (!move) return null;

        const history = next.history();
        const plyIndex = history.length - 1;
        const openingLine = history.join(' ');
        const uci = from + to + (move.promotion ?? '');
        const sessionId = gameSessionRef.current;

        if (selectedTimePreset.initialSec > 0 && selectedTimePreset.incrementSec > 0) {
          if (move.color === 'w') {
            setWhiteTime((t) => t + selectedTimePreset.incrementSec);
          } else {
            setBlackTime((t) => t + selectedTimePreset.incrementSec);
          }
        }

        setLiveBadges((prev) => [
          ...prev.filter((b) => b.ply < plyIndex),
          {
            ply: plyIndex,
            moveNumber: Math.floor(plyIndex / 2) + 1,
            color: move.color,
            san: move.san,
            from,
            to,
            fenAfter: next.fen(),
          },
        ]);

        setViewPly(null);
        setSelectedSquare(null);
        setLegalTargets([]);
        setHintArrow([]);

        checkChessGameOver(next);
        evaluateMoveInQueue(
          sessionId,
          fenBefore,
          next.fen(),
          uci,
          move.color,
          plyIndex,
          openingLine
        );

        return { next, san: move.san, color: move.color };
      } catch {
        return null;
      }
    },
    [selectedTimePreset, checkChessGameOver, evaluateMoveInQueue]
  );

  // Taymer sanagichi
  useEffect(() => {
    if (
      screen !== 'play' ||
      gameResult !== null ||
      selectedTimePreset.initialSec === 0 ||
      game.history().length === 0
    ) {
      return;
    }

    const turn = game.turn();
    const interval = window.setInterval(() => {
      if (turn === 'w') {
        setWhiteTime((prev) => Math.max(0, Number((prev - 0.1).toFixed(1))));
      } else {
        setBlackTime((prev) => Math.max(0, Number((prev - 0.1).toFixed(1))));
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [game, screen, gameResult, selectedTimePreset]);

  // Bot yurishi
  useEffect(() => {
    if (gameMode !== 'bot' || screen !== 'play') return;
    if (gameResult !== null || game.isGameOver()) return;
    if (game.turn() === playerBotColor) return;

    let cancelled = false;
    setIsBotThinking(true);

    const runBot = async () => {
      try {
        if (!botEngineRef.current) {
          botEngineRef.current = new StockfishEngine();
        }
        const currentFen = game.fen();
        const [bestUci] = await Promise.all([
          botEngineRef.current.getBotMove(currentFen, botLevel),
          new Promise((r) => setTimeout(r, 320)),
        ]);

        if (cancelled || !bestUci || bestUci.length < 4) return;

        setGame((prev) => {
          if (prev.fen() !== currentFen || prev.isGameOver()) return prev;
          const applied = applyMoveToGame(
            prev,
            bestUci.slice(0, 2) as Square,
            bestUci.slice(2, 4) as Square,
            bestUci.length === 5 ? bestUci[4] : 'q'
          );
          return applied ? applied.next : prev;
        });
      } finally {
        if (!cancelled) setIsBotThinking(false);
      }
    };

    runBot();
    return () => {
      cancelled = true;
    };
  }, [game, gameMode, playerBotColor, botLevel, screen, gameResult, applyMoveToGame]);

  const resetGame = useCallback(
    (presetOverride?: TimePreset, targetScreen: AppScreen = 'play') => {
      const preset = presetOverride || selectedTimePreset;
      gameSessionRef.current += 1;
      evalCacheRef.current.clear();
      setGame(new Chess());
      setGameResult(null);
      setShowResultModal(false);
      setShowResignDrawModal(false);
      setIncomingDrawFrom(null);
      setReviewContext(null);
      setScreen(targetScreen);
      setViewPly(null);
      setIsBotThinking(false);
      setIsAutoThinking(false);
      setSelectedSquare(null);
      setLegalTargets([]);
      setHintArrow([]);
      setLiveBadges([]);
      setLiveEvalWhiteCp(0);
      setLiveMateWhite(undefined);
      setWhiteTime(preset.initialSec);
      setBlackTime(preset.initialSec);
    },
    [selectedTimePreset]
  );

  const handleInitMoves = useCallback(
    (moves: IncomingMove[]) => {
      const synced = new Chess();
      const badges: LiveMoveBadgeRecord[] = [];
      for (const m of moves) {
        try {
          const mv = synced.move({
            from: m.from as Square,
            to: m.to as Square,
            promotion: m.promotion || 'q',
          });
          if (mv) {
            const ply = synced.history().length - 1;
            badges.push({
              ply,
              moveNumber: Math.floor(ply / 2) + 1,
              color: mv.color,
              san: mv.san,
              from: mv.from as Square,
              to: mv.to as Square,
              fenAfter: synced.fen(),
            });
          }
        } catch {
          break;
        }
      }
      setLiveBadges(badges);
      setViewPly(null);
      setGame(synced);
      checkChessGameOver(synced);
    },
    [checkChessGameOver]
  );

  const handleOpponentMove = useCallback(
    (move: IncomingMove) => {
      setGame((prev) => {
        const applied = applyMoveToGame(
          prev,
          move.from as Square,
          move.to as Square,
          move.promotion || 'q'
        );
        return applied ? applied.next : prev;
      });
    },
    [applyMoveToGame]
  );

  const handleOpponentResign = useCallback(
    (resignedColor: 'w' | 'b') => {
      const winner: 'w' | 'b' = resignedColor === 'w' ? 'b' : 'w';
      finishGame({
        winner,
        title: winner === 'w' ? 'Oqlar g‘alaba qozondi!' : 'Qoralar g‘alaba qozondi!',
        reason: 'Raqib taslim bo‘ldi',
        kind: 'resign',
      });
    },
    [finishGame]
  );

  const handleDrawOfferReceived = useCallback((fromName: string) => {
    setIncomingDrawFrom(fromName);
  }, []);

  const handleDrawAccepted = useCallback(() => {
    finishGame({
      winner: 'draw',
      title: 'Durang!',
      reason: 'O‘zaro kelishuv (Draw)',
      kind: 'draw',
    });
  }, [finishGame]);

  const handleDrawDeclined = useCallback(() => {
    showToast('Raqib durang taklifini rad etdi');
  }, [showToast]);

  const handleRematchCb = useCallback(() => {
    resetGame();
  }, [resetGame]);

  const socketEnabled =
    gameMode === 'friend' && (screen === 'play' || screen === 'friend_setup');

  const {
    myColor,
    status: socketStatus,
    opponentJoined,
    opponentName,
    botUsername,
    sendMove,
    sendResign,
    sendDrawOffer,
    sendDrawAccept,
    sendDrawDecline,
    sendRematch,
    sendGameOver,
  } = useChessSocket({
    roomId,
    enabled: socketEnabled,
    onInitMoves: handleInitMoves,
    onOpponentMove: handleOpponentMove,
    onOpponentResign: handleOpponentResign,
    onDrawOffer: handleDrawOfferReceived,
    onDrawAccept: handleDrawAccepted,
    onDrawDecline: handleDrawDeclined,
    onRematch: handleRematchCb,
  });

  // Do'st xonaga qo'shilganda friend_setup dan avtomatik taxtaga o'tish
  useEffect(() => {
    if (screen === 'friend_setup' && gameMode === 'friend' && opponentJoined) {
      setScreen('play');
      showToast('Do‘stingiz qo‘shildi! O‘yin boshlandi.');
    }
  }, [screen, gameMode, opponentJoined, showToast]);

  const activeColor = gameMode === 'bot' ? playerBotColor : myColor;
  const currentBotMeta = DIFFICULTY_LABELS.find((d) => d.id === botLevel)!;

  // O'yin tugaganda tarixga avtomatik saqlash (localStorage)
  useEffect(() => {
    if (!gameResult) return;
    const sessionId = gameSessionRef.current;
    if (savedSessionIdsRef.current.has(sessionId)) return;

    const pgn = gameRef.current.pgn();
    const movesCount = gameRef.current.history().length;
    if (movesCount === 0 || !pgn) return;

    savedSessionIdsRef.current.add(sessionId);

    const mySide: 'w' | 'b' = activeColor === 'b' ? 'b' : 'w';
    const outcome: 'win' | 'loss' | 'draw' =
      gameResult.winner === 'draw'
        ? 'draw'
        : gameResult.winner === mySide
        ? 'win'
        : 'loss';

    const oppLabel =
      gameMode === 'bot'
        ? `${currentBotMeta.name} (${currentBotMeta.elo})`
        : opponentName;

    const whiteName = mySide === 'w' ? tgUserName : oppLabel;
    const blackName = mySide === 'b' ? tgUserName : oppLabel;

    const record: SavedGameRecord = {
      id: `${Date.now()}-${sessionId}`,
      dateIso: new Date().toISOString(),
      mode: gameMode,
      opponentName: oppLabel,
      myColor: mySide,
      whiteName,
      blackName,
      outcome,
      resultTitle: gameResult.title,
      reason: gameResult.reason,
      movesCount,
      timeLabel: selectedTimePreset.label,
      pgn,
    };

    setSavedGames(saveGameToHistory(record));
  }, [gameResult, activeColor, gameMode, currentBotMeta, opponentName, tgUserName, selectedTimePreset]);

  // ADMIN AUTO-PLAY
  const currentGameFen = game.fen();

  useEffect(() => {
    if (!isAdmin || !autoPlayEnabled) {
      setIsAutoThinking(false);
      return;
    }
    const curGame = gameRef.current;
    if (screen !== 'play' || gameResult !== null || curGame.isGameOver()) {
      setIsAutoThinking(false);
      return;
    }

    const isMyTurn =
      gameMode === 'bot'
        ? curGame.turn() === playerBotColor
        : myColor !== 'spectator' && curGame.turn() === myColor;

    if (!isMyTurn) {
      setIsAutoThinking(false);
      return;
    }

    let cancelled = false;
    setIsAutoThinking(true);

    const runAutoPlay = async () => {
      try {
        if (!autoEngineRef.current) {
          autoEngineRef.current = new StockfishEngine();
        }
        const [bestUci] = await Promise.all([
          autoEngineRef.current.getBestMove(currentGameFen, 13, 550),
          new Promise((r) => setTimeout(r, 250)),
        ]);

        if (cancelled || !bestUci || bestUci.length < 4) return;

        const latestGame = gameRef.current;
        if (latestGame.fen() !== currentGameFen || latestGame.isGameOver()) return;

        const from = bestUci.slice(0, 2) as Square;
        const to = bestUci.slice(2, 4) as Square;
        const promo = bestUci.length === 5 ? bestUci[4] : 'q';

        const applied = applyMoveToGame(latestGame, from, to, promo);
        if (!applied) return;

        setGame(applied.next);
        if (gameMode === 'friend') {
          sendMove(from, to, applied.san, promo);
        }
      } finally {
        if (!cancelled) setIsAutoThinking(false);
      }
    };

    runAutoPlay();
    return () => {
      cancelled = true;
      setIsAutoThinking(false);
    };
  }, [
    isAdmin,
    autoPlayEnabled,
    currentGameFen,
    screen,
    gameResult,
    gameMode,
    playerBotColor,
    myColor,
    applyMoveToGame,
    sendMove,
  ]);

  const isViewingHistory = viewPly !== null && viewPly < liveBadges.length;

  const canPlayerMoveNow = () => {
    if (isViewingHistory) return false;
    if (gameResult !== null || game.isGameOver() || isBotThinking || isAutoThinking) {
      return false;
    }
    if (gameMode === 'friend') {
      if (myColor === 'spectator') return false;
      return game.turn() === myColor;
    }
    return game.turn() === playerBotColor;
  };

  const executePlayerMove = (from: Square, to: Square): boolean => {
    if (!canPlayerMoveNow()) return false;
    const applied = applyMoveToGame(game, from, to, 'q');
    if (!applied) return false;
    setGame(applied.next);
    if (gameMode === 'friend') {
      sendMove(from, to, applied.san, 'q');
    }
    return true;
  };

  const onSquareClick = (square: Square) => {
    if (!canPlayerMoveNow()) {
      setSelectedSquare(null);
      setLegalTargets([]);
      return;
    }

    if (selectedSquare && legalTargets.some((t) => t.to === square)) {
      executePlayerMove(selectedSquare, square);
      return;
    }

    const piece = game.get(square);
    if (piece && piece.color === game.turn()) {
      setSelectedSquare(square);
      const moves = game.moves({ square, verbose: true });
      setLegalTargets(
        moves.map((m) => ({
          to: m.to as Square,
          isCapture: Boolean(m.captured),
        }))
      );
    } else {
      setSelectedSquare(null);
      setLegalTargets([]);
    }
  };

  const onDrop = (sourceSquare: Square, targetSquare: Square) => {
    return executePlayerMove(sourceSquare, targetSquare);
  };

  const handleStartBotMatch = () => {
    const chosenColor: 'w' | 'b' =
      colorChoice === 'random'
        ? Math.random() < 0.5
          ? 'w'
          : 'b'
        : colorChoice;
    setGameMode('bot');
    setPlayerBotColor(chosenColor);
    resetGame(selectedTimePreset, 'play');
  };

  const handleOpenFriendLobby = () => {
    const freshRoom = generateRoomCode();
    setGameMode('friend');
    setRoomId(freshRoom);
    setJoinCodeInput('');
    resetGame(selectedTimePreset, 'friend_setup');
  };

  const handleJoinByCode = () => {
    const cleaned = joinCodeInput
      .trim()
      .replace(/.*start=/i, '')
      .replace(/.*room=/i, '')
      .replace(/[^a-zA-Z0-9_-]/g, '');
    if (cleaned.length < 3) {
      showToast('To‘g‘ri xona kodini kiriting');
      return;
    }
    setGameMode('friend');
    setRoomId(cleaned);
    resetGame(selectedTimePreset, 'play');
  };

  const handleInviteFriend = () => {
    const inviteLink = botUsername
      ? `https://t.me/${botUsername}?start=${roomId}`
      : `${window.location.origin}/?room=${roomId}`;
    const shareText = '♟ Shaxmat o‘ynaymizmi? Xonaga qo‘shilish uchun havolani bosing:';
    const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(
      inviteLink
    )}&text=${encodeURIComponent(shareText)}`;

    const tg = window.Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(telegramShareUrl);
    } else {
      window.open(telegramShareUrl, '_blank');
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2500);
    }
  };

  const handleConfirmResign = () => {
    setShowResignDrawModal(false);
    if (gameResult !== null) return;
    const loserColor: 'w' | 'b' = activeColor === 'b' ? 'b' : 'w';
    const winner: 'w' | 'b' = loserColor === 'w' ? 'b' : 'w';
    if (gameMode === 'friend') sendResign();
    finishGame({
      winner,
      title: winner === 'w' ? 'Oqlar g‘alaba qozondi!' : 'Qoralar g‘alaba qozondi!',
      reason: 'Taslim bo‘lish (Resign)',
      kind: 'resign',
    });
  };

  const handleOfferOrAgreeDraw = () => {
    setShowResignDrawModal(false);
    if (gameResult !== null) return;
    if (gameMode === 'bot') {
      finishGame({
        winner: 'draw',
        title: 'Durang!',
        reason: 'Durang bilan yakunlandi',
        kind: 'draw',
      });
    } else {
      sendDrawOffer();
      showToast('Raqibga durang taklif qilindi...');
    }
  };

  const handleHint = async () => {
    if (gameMode !== 'bot' || !canPlayerMoveNow()) return;
    if (!evalEngineRef.current) evalEngineRef.current = new StockfishEngine();
    const res = await evalEngineRef.current.evaluatePosition(game.fen(), 11);
    const uci = res.bestMove?.uci;
    if (uci && uci.length >= 4) {
      setHintArrow([
        [
          uci.slice(0, 2) as Square,
          uci.slice(2, 4) as Square,
          'rgba(247, 198, 49, 0.92)',
        ],
      ]);
    }
  };

  const handleUndo = () => {
    if (gameMode !== 'bot' || isBotThinking || game.history().length === 0 || gameResult) {
      return;
    }
    const next = new Chess();
    next.loadPgn(game.pgn());
    next.undo();
    if (next.turn() !== playerBotColor && next.history().length > 0) {
      next.undo();
    }
    const newLen = next.history().length;
    setLiveBadges((prev) => prev.slice(0, newLen));
    setViewPly(null);
    setSelectedSquare(null);
    setLegalTargets([]);
    setHintArrow([]);
    setGame(next);
  };

  const openCurrentGameReview = () => {
    const oppLabel =
      gameMode === 'bot' ? currentBotMeta.name : opponentName;
    const mySide: 'w' | 'b' = activeColor === 'b' ? 'b' : 'w';
    setReviewContext({
      pgn: game.pgn(),
      whiteName: mySide === 'w' ? tgUserName : oppLabel,
      blackName: mySide === 'b' ? tgUserName : oppLabel,
      winnerTitle: gameResult?.title || 'O‘yin tahlili',
      returnTo: 'play',
    });
    setScreen('review');
  };

  const openSavedGameReview = (rec: SavedGameRecord, returnTo: AppScreen) => {
    setReviewContext({
      pgn: rec.pgn,
      whiteName: rec.whiteName,
      blackName: rec.blackName,
      winnerTitle: rec.resultTitle,
      returnTo,
    });
    setScreen('review');
  };

  const viewedRecord =
    isViewingHistory && viewPly !== null ? liveBadges[viewPly] : liveBadges[liveBadges.length - 1];
  const displayedFen =
    isViewingHistory && viewedRecord ? viewedRecord.fenAfter : game.fen();
  const displayedChess = useMemo(() => new Chess(displayedFen), [displayedFen]);

  const displayedEvalCp =
    isViewingHistory && viewedRecord?.evalWhiteCp !== undefined
      ? viewedRecord.evalWhiteCp
      : liveEvalWhiteCp;
  const displayedMate =
    isViewingHistory && viewedRecord
      ? viewedRecord.mateWhite
      : liveMateWhite;

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};

    if (viewedRecord) {
      const tint =
        viewedRecord.rating && liveEvalEnabled
          ? BADGE_META[viewedRecord.rating].squareTint
          : 'rgba(205, 210, 106, 0.52)';
      styles[viewedRecord.from] = { backgroundColor: tint };
      styles[viewedRecord.to] = { backgroundColor: tint };
    }

    if (!isViewingHistory && selectedSquare) {
      styles[selectedSquare] = {
        backgroundColor: 'rgba(255, 235, 80, 0.65)',
      };
    }

    if (!isViewingHistory) {
      for (const target of legalTargets) {
        styles[target.to] = {
          ...styles[target.to],
          backgroundImage: target.isCapture
            ? 'radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.36) 60%, rgba(0, 0, 0, 0.36) 74%, transparent 76%)'
            : 'radial-gradient(circle, rgba(0, 0, 0, 0.28) 23%, transparent 25%)',
        };
      }
    }

    if (displayedChess.inCheck()) {
      const kingSq = findKingSquare(displayedChess, displayedChess.turn());
      if (kingSq) {
        styles[kingSq] = {
          backgroundImage:
            'radial-gradient(circle, rgba(255, 45, 45, 0.96) 0%, rgba(215, 20, 20, 0.85) 56%, rgba(160, 0, 0, 0.45) 100%)',
        };
      }
    }

    return styles;
  }, [displayedChess, viewedRecord, liveEvalEnabled, isViewingHistory, selectedSquare, legalTargets]);

  const overlayState: BoardOverlayState = useMemo(() => {
    const res: BoardOverlayState = {};
    if (liveEvalEnabled && viewedRecord?.rating && (isViewingHistory || !gameResult)) {
      res.badgeSquare = viewedRecord.to;
      res.badgeRating = viewedRecord.rating;
    }
    if (!isViewingHistory && gameResult && gameResult.winner !== 'draw') {
      const winnerColor = gameResult.winner;
      const loserColor: 'w' | 'b' = winnerColor === 'w' ? 'b' : 'w';
      res.winnerKingSquare = findKingSquare(game, winnerColor);
      res.loserKingSquare = findKingSquare(game, loserColor);
      res.loserKind =
        gameResult.kind === 'timeout'
          ? 'timeout'
          : gameResult.kind === 'resign'
          ? 'resign'
          : 'checkmate';
    }
    return res;
  }, [liveEvalEnabled, viewedRecord, isViewingHistory, gameResult, game]);

  const boardSize = Math.min(364, window.innerWidth - 24);
  const materialDiff = getMaterialDiff(displayedChess);

  const isBoardFlipped = activeColor === 'b';
  const topColor: 'w' | 'b' = isBoardFlipped ? 'w' : 'b';
  const bottomColor: 'w' | 'b' = isBoardFlipped ? 'b' : 'w';

  const topName =
    gameMode === 'bot'
      ? `${currentBotMeta.name} (${currentBotMeta.elo})`
      : opponentName;
  const bottomName = tgUserName;

  const topTime = topColor === 'w' ? whiteTime : blackTime;
  const bottomTime = bottomColor === 'w' ? whiteTime : blackTime;
  const topMat = topColor === 'w' ? materialDiff : -materialDiff;
  const bottomMat = bottomColor === 'w' ? materialDiff : -materialDiff;

  const stats = useMemo(() => computeStats(savedGames), [savedGames]);

  const stepHistory = (dir: -1 | 1) => {
    if (liveBadges.length === 0) return;
    if (dir === -1) {
      if (viewPly === null) {
        setViewPly(Math.max(0, liveBadges.length - 2));
      } else {
        setViewPly(Math.max(0, viewPly - 1));
      }
    } else {
      if (viewPly === null) return;
      if (viewPly >= liveBadges.length - 1) {
        setViewPly(null);
      } else {
        setViewPly(viewPly + 1);
      }
    }
  };

  const renderTimeSelector = () => (
    <div className="card glass-panel">
      <div className="card-title">⏱ VAQT TANLASH</div>
      <button
        className={`time-full-btn ${timePresetId === 'none' ? 'active' : ''}`}
        onClick={() => setTimePresetId('none')}
      >
        No Timer (Vaqtsiz)
      </button>

      <div className="time-group-label">🚀 Bullet</div>
      <div className="time-grid">
        {TIME_PRESETS.filter((t) => t.group === 'bullet').map((t) => (
          <button
            key={t.id}
            className={`time-btn ${timePresetId === t.id ? 'active' : ''}`}
            onClick={() => setTimePresetId(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="time-group-label">⚡ Blitz</div>
      <div className="time-grid">
        {TIME_PRESETS.filter((t) => t.group === 'blitz').map((t) => (
          <button
            key={t.id}
            className={`time-btn ${timePresetId === t.id ? 'active' : ''}`}
            onClick={() => setTimePresetId(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="time-group-label">⏱ Rapid</div>
      <div className="time-grid">
        {TIME_PRESETS.filter((t) => t.group === 'rapid').map((t) => (
          <button
            key={t.id}
            className={`time-btn ${timePresetId === t.id ? 'active' : ''}`}
            onClick={() => setTimePresetId(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );

  const isLobbyScreen =
    screen === 'home' ||
    screen === 'bot_setup' ||
    screen === 'friend_setup' ||
    screen === 'puzzles' ||
    screen === 'learn' ||
    screen === 'history';

  const headerSub =
    screen === 'home'
      ? 'Chess.com uslubidagi Mini App'
      : screen === 'bot_setup'
      ? 'Bot darajasi va vaqtni tanlang'
      : screen === 'friend_setup'
      ? 'Xona yaratish yoki kod bilan qo‘shilish'
      : screen === 'puzzles'
      ? `Puzzles ELO: ${puzzleProfile.elo} • 🔥 ${puzzleProfile.streak}`
      : screen === 'learn'
      ? `Ta'lim • ${learnProgress.completedLessons.length}/12 dars • ${learnProgress.completedOpenings.length}/52 debyut`
      : screen === 'history'
      ? `Jami saqlangan o‘yinlar: ${savedGames.length}`
      : screen === 'review'
      ? 'Stockfish Game Review'
      : gameMode === 'bot'
      ? isAutoThinking
        ? '⚡ Auto tahlil qilmoqda...'
        : isBotThinking
        ? `${currentBotMeta.name} o‘ylamoqda...`
        : `Bot: ${currentBotMeta.name} (${currentBotMeta.elo})`
      : `${socketStatus} • ${roomId}`;

  return (
    <div className={`app-shell ${isLobbyScreen ? 'with-nav-pad' : ''}`}>
      {/* YUQORI SARLAVHA */}
      <header className="topbar glass-panel">
        <div className="topbar-left">
          {screen !== 'home' ? (
            <button
              className="back-circle-btn"
              onClick={() => {
                if (screen === 'review' && reviewContext) {
                  setScreen(reviewContext.returnTo);
                } else {
                  setScreen('home');
                }
              }}
              title="Ortga"
            >
              ←
            </button>
          ) : (
            <span className="logo-pawn">♟</span>
          )}
          <div className="topbar-text">
            <div className="topbar-title">Chess Bot</div>
            <div className="topbar-sub">{headerSub}</div>
          </div>
        </div>

        <div className="topbar-actions">
          {isAdmin && (
            <button
              className={`auto-chip ${autoPlayEnabled ? 'active' : ''}`}
              onClick={() => setAutoPlayEnabled((v) => !v)}
              title="Admin Auto-Play"
            >
              ⚡ AUTO
            </button>
          )}
          {screen === 'play' && (
            <>
              <button
                className="icon-chip"
                onClick={() =>
                  setScreen(gameMode === 'bot' ? 'bot_setup' : 'friend_setup')
                }
                title="Sozlamalar"
              >
                ⚙
              </button>
              <button
                className="mode-btn"
                onClick={openCurrentGameReview}
                disabled={game.history().length === 0}
              >
                📊 Review
              </button>
            </>
          )}
        </div>
      </header>

      {toastMsg && <div className="glass-toast">{toastMsg}</div>}

      {/* Raqibdan kelgan durang taklifi banneri */}
      {incomingDrawFrom && screen === 'play' && !gameResult && (
        <div className="draw-offer-banner glass-panel">
          <span>🤝 {incomingDrawFrom} durang taklif qildi</span>
          <div className="draw-offer-actions">
            <button
              className="draw-accept-btn"
              onClick={() => {
                sendDrawAccept();
                handleDrawAccepted();
              }}
            >
              ✓ Qabul
            </button>
            <button
              className="draw-decline-btn"
              onClick={() => {
                setIncomingDrawFrom(null);
                sendDrawDecline();
              }}
            >
              ✕ Rad
            </button>
          </div>
        </div>
      )}

      {/* ==================== 1. BOSH SAHIFA (HOME LOBBY) ==================== */}
      {screen === 'home' && (
        <div className="home-screen">
          <div className="profile-hero glass-panel">
            <div className="profile-top">
              <div className="profile-avatar-lg">♔</div>
              <div className="profile-meta">
                <div className="profile-name">
                  {tgUserName} {isAdmin && <span className="admin-tag">ADMIN</span>}
                </div>
                <div className="profile-sub">
                  {stats.total > 0
                    ? `G‘alaba foizi: ${stats.winRate}% • ${stats.total} ta partiya`
                    : 'Hali o‘yin o‘ynalmagan — birinchi partiyani boshlang!'}
                </div>
              </div>
            </div>

            <div className="stats-pill-row">
              <div className="stat-box">
                <strong className="stat-win">{stats.wins}</strong>
                <span>G‘alaba</span>
              </div>
              <div className="stat-box">
                <strong className="stat-draw">{stats.draws}</strong>
                <span>Durang</span>
              </div>
              <div className="stat-box">
                <strong className="stat-loss">{stats.losses}</strong>
                <span>Mag‘lubiyat</span>
              </div>
            </div>
          </div>

          {game.history().length > 0 && !gameResult && (
            <button
              className="resume-banner glass-panel"
              onClick={() => setScreen('play')}
            >
              <div>
                <strong>▶ Davom etayotgan o‘yin</strong>
                <small>
                  {gameMode === 'bot'
                    ? `Bot: ${currentBotMeta.name}`
                    : `Do‘st xonasi: ${roomId}`}{' '}
                  • {game.history().length} yurish
                </small>
              </div>
              <span className="resume-arrow">→</span>
            </button>
          )}

          <div className="home-action-grid">
            <button
              className="action-hero-card glass-panel"
              onClick={() => setScreen('bot_setup')}
            >
              <div className="action-icon-wrap green">🤖</div>
              <div className="action-text">
                <div className="action-title">Bot bilan o‘ynash</div>
                <div className="action-desc">
                  4 xil daraja (600–2400) • Jonli tahlil va Hint
                </div>
              </div>
              <span className="action-chevron">›</span>
            </button>

            <button
              className="action-hero-card glass-panel"
              onClick={handleOpenFriendLobby}
            >
              <div className="action-icon-wrap blue">🤝</div>
              <div className="action-text">
                <div className="action-title">Do‘st bilan o‘ynash</div>
                <div className="action-desc">
                  Telegram havola yaratish yoki xona kodi bilan ulanish
                </div>
              </div>
              <span className="action-chevron">›</span>
            </button>

            <button
              className="action-hero-card glass-panel"
              onClick={() => setScreen('puzzles')}
            >
              <div className="action-icon-wrap gold">🧩</div>
              <div className="action-text">
                <div className="action-title">Puzzles & Puzzle Rush</div>
                <div className="action-desc">
                  ELO: {puzzleProfile.elo} • 200–2000+ masalalar va 🔥 Rush
                </div>
              </div>
              <span className="action-chevron">›</span>
            </button>

            <button
              className="action-hero-card glass-panel"
              onClick={() => setScreen('learn')}
            >
              <div className="action-icon-wrap purple">🎓</div>
              <div className="action-text">
                <div className="action-title">Ta&apos;lim (Learn • 52 Debyut)</div>
                <div className="action-desc">
                  Asoslar, taktikalar va 52 ta himoya-hujum darsliklari
                </div>
              </div>
              <span className="action-chevron">›</span>
            </button>

            <button
              className="action-hero-card glass-panel"
              onClick={() => setScreen('history')}
            >
              <div className="action-icon-wrap teal">📊</div>
              <div className="action-text">
                <div className="action-title">O‘yinlar tarixi & Tahlil</div>
                <div className="action-desc">
                  Avvalgi partiyalar ({savedGames.length}) va Game Review
                </div>
              </div>
              <span className="action-chevron">›</span>
            </button>
          </div>

          <button
            className="btn-primary big-green"
            onClick={() => {
              setGameMode('bot');
              setPlayerBotColor('w');
              resetGame(selectedTimePreset, 'play');
            }}
          >
            ⚡ Tezkor o‘yin ({currentBotMeta.name} • {selectedTimePreset.label})
          </button>

          {savedGames.length > 0 && (
            <div className="card glass-panel">
              <div className="section-head">
                <span className="card-title" style={{ margin: 0 }}>
                  📜 SO‘NGGI O‘YINLAR
                </span>
                <button
                  className="link-btn"
                  onClick={() => setScreen('history')}
                >
                  Barchasi ›
                </button>
              </div>
              <div className="history-list">
                {savedGames.slice(0, 3).map((rec) => (
                  <button
                    key={rec.id}
                    className="history-item"
                    onClick={() => openSavedGameReview(rec, 'home')}
                  >
                    <div className={`outcome-dot ${rec.outcome}`}>
                      {rec.outcome === 'win' ? 'W' : rec.outcome === 'loss' ? 'L' : 'D'}
                    </div>
                    <div className="history-info">
                      <div className="history-opp">
                        {rec.mode === 'bot' ? '🤖' : '🤝'} {rec.opponentName}
                      </div>
                      <div className="history-sub">
                        {rec.reason} • {rec.movesCount} yurish • {rec.timeLabel}
                      </div>
                    </div>
                    <span className="review-tag">Review ›</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 2. BOT SOZLAMALARI ==================== */}
      {screen === 'bot_setup' && (
        <div className="setup-screen">
          <div className="card glass-panel">
            <div className="card-title">🤖 BOT DARAJASINI TANLANG</div>
            <div className="level-grid">
              {DIFFICULTY_LABELS.map((lvl) => (
                <button
                  key={lvl.id}
                  className={`level-pill ${botLevel === lvl.id ? 'active' : ''}`}
                  onClick={() => setBotLevel(lvl.id)}
                >
                  <span className="lvl-emoji">{lvl.avatar}</span>
                  <span>{lvl.name}</span>
                  <small>{lvl.elo}</small>
                </button>
              ))}
            </div>
            <div className="bot-tagline">{currentBotMeta.tagline}</div>

            <div className="color-pick-row">
              <span>Sizning rangingiz:</span>
              <div className="color-icon-btns">
                <button
                  className={colorChoice === 'w' ? 'active' : ''}
                  onClick={() => setColorChoice('w')}
                >
                  ♔ Oq
                </button>
                <button
                  className={colorChoice === 'random' ? 'active' : ''}
                  onClick={() => setColorChoice('random')}
                >
                  ❓ Tasodifiy
                </button>
                <button
                  className={colorChoice === 'b' ? 'active' : ''}
                  onClick={() => setColorChoice('b')}
                >
                  ♚ Qora
                </button>
              </div>
            </div>
          </div>

          {renderTimeSelector()}

          <button className="btn-primary big-green" onClick={handleStartBotMatch}>
            ▶ O‘yinni boshlash
          </button>
        </div>
      )}

      {/* ==================== 3. DO'ST BILAN O'YNASH (XONA) ==================== */}
      {screen === 'friend_setup' && (
        <div className="setup-screen">
          <div className="card glass-panel">
            <div className="card-title">🤝 YANGI XONA YARATISH</div>
            <div className="room-code-box">
              <div>
                <small className="room-code-label">Xona kodi</small>
                <div className="room-code-val">{roomId}</div>
              </div>
              <span className={`room-status-pill ${opponentJoined ? 'online' : ''}`}>
                {opponentJoined ? '✅ Raqib ulandi' : '⏳ Kutilmoqda'}
              </span>
            </div>

            <button className="btn-invite" onClick={handleInviteFriend}>
              {copiedNotice
                ? '✅ Havola nusxalandi!'
                : '🔗 Do‘stga Telegram havola yuborish'}
            </button>

            <button
              className="btn-primary big-green"
              style={{ marginTop: 8 }}
              onClick={() => setScreen('play')}
            >
              ♟ Xonaga kirish (Taxtani ochish)
            </button>
          </div>

          <div className="card glass-panel">
            <div className="card-title">🔑 KOD ORQALI QO‘SHILISH</div>
            <div className="join-row">
              <input
                type="text"
                className="glass-input"
                placeholder="Do‘stingiz yuborgan kod..."
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
              />
              <button className="btn-join-code" onClick={handleJoinByCode}>
                Kirish
              </button>
            </div>
          </div>

          {renderTimeSelector()}
        </div>
      )}

      {/* ==================== 3.5 PUZZLES & PUZZLE RUSH ==================== */}
      {screen === 'puzzles' && (
        <PuzzlesView
          onProfileChange={(p) => setPuzzleProfile(p)}
          onAnalyzePgn={(pgn, title) => {
            setReviewContext({
              pgn,
              whiteName: 'Oqlar',
              blackName: 'Qoralar',
              winnerTitle: title,
              returnTo: 'puzzles',
            });
            setScreen('review');
          }}
        />
      )}

      {/* ==================== 3.8 TA'LIM (LEARN & 52 OPENINGS) ==================== */}
      {screen === 'learn' && (
        <LearnView
          onPlayCoach={() => {
            setGameMode('bot');
            setBotLevel('medium');
            setLiveEvalEnabled(true);
            resetGame(selectedTimePreset, 'play');
          }}
          onProgressChange={(lp) => setLearnProgress(lp)}
        />
      )}

      {/* ==================== 4. O'YINLAR TARIXI ==================== */}
      {screen === 'history' && (
        <div className="setup-screen">
          <div className="card glass-panel">
            <div className="section-head">
              <span className="card-title" style={{ margin: 0 }}>
                📜 O‘YINLAR TARIXI ({savedGames.length})
              </span>
              {savedGames.length > 0 && (
                <button
                  className="link-btn danger"
                  onClick={() => {
                    setSavedGames(clearGameHistory());
                    showToast('Tarix tozalandi');
                  }}
                >
                  Tozalash
                </button>
              )}
            </div>

            {savedGames.length === 0 ? (
              <div className="empty-history">
                <div className="empty-icon">♟</div>
                <p>Hali yakunlangan o‘yinlar yo‘q.</p>
                <button
                  className="btn-primary"
                  onClick={() => setScreen('bot_setup')}
                >
                  🤖 Birinchi o‘yinni boshlash
                </button>
              </div>
            ) : (
              <div className="history-list">
                {savedGames.map((rec) => (
                  <div key={rec.id} className="history-row-wrap">
                    <button
                      className="history-item"
                      onClick={() => openSavedGameReview(rec, 'history')}
                    >
                      <div className={`outcome-dot ${rec.outcome}`}>
                        {rec.outcome === 'win'
                          ? 'W'
                          : rec.outcome === 'loss'
                          ? 'L'
                          : 'D'}
                      </div>
                      <div className="history-info">
                        <div className="history-opp">
                          <span>
                            {rec.mode === 'bot' ? '🤖' : '🤝'} {rec.opponentName}
                          </span>
                          <span className="history-date">
                            {formatShortDate(rec.dateIso)}
                          </span>
                        </div>
                        <div className="history-sub">
                          {rec.reason} • {rec.movesCount} yurish • {rec.timeLabel}
                        </div>
                      </div>
                      <span className="review-tag">Review ›</span>
                    </button>
                    <button
                      className="history-del-btn"
                      onClick={() => setSavedGames(deleteGameFromHistory(rec.id))}
                      title="O‘chirish"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 5. O'YIN EKRANI (PLAY) ==================== */}
      {screen === 'play' && (
        <div className="play-container">
          <EvalBar
            evalWhiteCp={displayedEvalCp}
            mateIn={displayedMate}
            orientation="horizontal"
          />

          {gameMode === 'friend' && !opponentJoined && (
            <div className="mini-invite-row glass-panel">
              <span>Xona: {roomId}</span>
              <button className="mini-invite-btn" onClick={handleInviteFriend}>
                {copiedNotice ? '✅ Nusxalandi' : '🤝 Havola yuborish'}
              </button>
            </div>
          )}

          <div className="player-bar">
            <div className="player-bar-left">
              <div className="mini-avatar">
                {gameMode === 'bot' ? currentBotMeta.avatar : '👤'}
              </div>
              <span className="player-bar-name">{topName}</span>
              {topMat > 0 && <span className="mat-badge">+{topMat}</span>}
            </div>
            {selectedTimePreset.initialSec > 0 && (
              <div
                className={`clock-box ${
                  game.turn() === topColor && !gameResult ? 'active' : ''
                } ${topTime < 15 ? 'low' : ''}`}
              >
                ⏱ {formatClock(topTime)}
              </div>
            )}
          </div>

          <BoardOverlayContext.Provider value={overlayState}>
            <div
              className="board-glass-frame"
              style={{ width: boardSize + 8, height: boardSize + 8 }}
            >
              <Chessboard
                boardWidth={boardSize}
                position={displayedFen}
                boardOrientation={isBoardFlipped ? 'black' : 'white'}
                arePiecesDraggable={!isViewingHistory && gameResult === null}
                onPieceDrop={onDrop}
                onSquareClick={onSquareClick}
                customDarkSquareStyle={{ backgroundColor: '#769656' }}
                customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
                customSquareStyles={customSquareStyles}
                customArrows={isViewingHistory ? [] : hintArrow}
                customSquare={CustomLiveSquare as any}
              />
            </div>
          </BoardOverlayContext.Provider>

          <div className="player-bar">
            <div className="player-bar-left">
              <div className="mini-avatar self">♔</div>
              <span className="player-bar-name">{bottomName}</span>
              {bottomMat > 0 && <span className="mat-badge">+{bottomMat}</span>}
            </div>
            <div className="player-bar-right">
              <button
                className={`live-tag-toggle ${liveEvalEnabled ? 'on' : ''}`}
                onClick={() => setLiveEvalEnabled((v) => !v)}
              >
                {liveEvalEnabled ? '✨ Tahlil: ON' : 'Tahlil: OFF'}
              </button>
              {selectedTimePreset.initialSec > 0 && (
                <div
                  className={`clock-box ${
                    game.turn() === bottomColor && !gameResult ? 'active' : ''
                  } ${bottomTime < 15 ? 'low' : ''}`}
                >
                  ⏱ {formatClock(bottomTime)}
                </div>
              )}
            </div>
          </div>

          {liveBadges.length > 0 && (
            <div className="move-strip-wrap glass-panel">
              <button
                className="strip-nav-btn"
                onClick={() => stepHistory(-1)}
                disabled={viewPly === 0}
              >
                ◀
              </button>
              <div className="move-strip" ref={moveStripRef}>
                {liveBadges.map((m, idx) => {
                  const isActive =
                    viewPly === null ? idx === liveBadges.length - 1 : viewPly === idx;
                  return (
                    <button
                      key={m.ply}
                      className={`move-pill ${isActive ? 'active' : ''}`}
                      onClick={() =>
                        setViewPly(idx === liveBadges.length - 1 ? null : idx)
                      }
                    >
                      <span className="move-num">
                        {m.color === 'w' ? `${m.moveNumber}.` : ''}
                      </span>
                      {m.rating && <MoveBadge type={m.rating} size={16} inline />}
                      <span>{m.san}</span>
                    </button>
                  );
                })}
              </div>
              <button
                className="strip-nav-btn"
                onClick={() => stepHistory(1)}
                disabled={viewPly === null}
              >
                ▶
              </button>
            </div>
          )}

          {isViewingHistory && (
            <button
              className="return-live-btn"
              onClick={() => setViewPly(null)}
            >
              ↩ Joriy yurishga qaytish
            </button>
          )}

          <div
            className={`bottom-dock glass-panel ${
              gameMode === 'friend' ? 'cols-2' : 'cols-4'
            }`}
          >
            <button className="dock-btn" onClick={() => setScreen('home')}>
              <span>🏠</span>
              <small>Menyu</small>
            </button>
            <button
              className="dock-btn"
              onClick={() => setShowResignDrawModal(true)}
              disabled={gameResult !== null}
            >
              <span>🏳</span>
              <small>Taslim</small>
            </button>
            {gameMode === 'bot' && (
              <>
                <button
                  className="dock-btn"
                  onClick={handleHint}
                  disabled={!canPlayerMoveNow()}
                >
                  <span>💡</span>
                  <small>Hint</small>
                </button>
                <button
                  className="dock-btn"
                  onClick={handleUndo}
                  disabled={
                    game.history().length === 0 ||
                    gameResult !== null ||
                    isBotThinking
                  }
                >
                  <span>↩</span>
                  <small>Undo</small>
                </button>
              </>
            )}
          </div>

          {gameResult && (
            <button
              className="btn-primary big-green"
              onClick={openCurrentGameReview}
            >
              🔍 Game Review (To‘liq tahlil)
            </button>
          )}
        </div>
      )}

      {/* ==================== 6. GAME REVIEW ==================== */}
      {screen === 'review' && (
        <GameReview
          pgn={reviewContext?.pgn || game.pgn()}
          whiteName={reviewContext?.whiteName || tgUserName}
          blackName={reviewContext?.blackName || currentBotMeta.name}
          onShareToChat={
            reviewContext?.returnTo === 'play' && gameMode === 'friend'
              ? (data) => {
                  sendGameOver({
                    winner: reviewContext?.winnerTitle || 'Yakuni',
                    ...data,
                  });
                  showToast('Natija Telegram chatga yuborildi!');
                }
              : undefined
          }
          onRematch={() => {
            if (reviewContext?.returnTo === 'play') {
              resetGame();
              if (gameMode === 'friend') sendRematch();
            } else {
              setScreen('bot_setup');
            }
          }}
        />
      )}

      {/* PASTKI NAVIGATSIYA PANELI (Chess.com uslubida: Bosh, Puzzles, Ta'lim, Do'st, Tarix) */}
      {isLobbyScreen && (
        <nav className="lobby-nav lobby-nav-5 glass-panel">
          <button
            className={`lobby-nav-btn ${screen === 'home' ? 'active' : ''}`}
            onClick={() => setScreen('home')}
          >
            <span>🏠</span>
            <small>Bosh</small>
          </button>
          <button
            className={`lobby-nav-btn ${screen === 'puzzles' ? 'active' : ''}`}
            onClick={() => setScreen('puzzles')}
          >
            <span>🧩</span>
            <small>Puzzles</small>
          </button>
          <button
            className={`lobby-nav-btn ${screen === 'learn' ? 'active' : ''}`}
            onClick={() => setScreen('learn')}
          >
            <span>🎓</span>
            <small>Ta&apos;lim</small>
          </button>
          <button
            className={`lobby-nav-btn ${screen === 'friend_setup' ? 'active' : ''}`}
            onClick={handleOpenFriendLobby}
          >
            <span>🤝</span>
            <small>Do‘st</small>
          </button>
          <button
            className={`lobby-nav-btn ${screen === 'history' ? 'active' : ''}`}
            onClick={() => setScreen('history')}
          >
            <span>📜</span>
            <small>Tarix</small>
          </button>
        </nav>
      )}

      {/* TASLIM / DURANG MODALI */}
      {showResignDrawModal && !gameResult && (
        <div
          className="modal-backdrop"
          onClick={() => setShowResignDrawModal(false)}
        >
          <div
            className="result-modal glass-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="modal-heading">O‘yinni yakunlash</h3>
            <p className="result-reason">Quyidagilardan birini tanlang:</p>
            <div className="modal-stack">
              <button className="btn-danger" onClick={handleConfirmResign}>
                🏳 Taslim bo‘lish (Resign)
              </button>
              <button className="btn-glass-accent" onClick={handleOfferOrAgreeDraw}>
                🤝 {gameMode === 'friend' ? 'Durang taklif qilish' : 'Durang (Draw)'}
              </button>
              <button
                className="btn-secondary"
                onClick={() => setShowResignDrawModal(false)}
              >
                Bekor qilish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* O'YIN TUGASHI NATIJA MODALI */}
      {showResultModal && gameResult && (
        <div className="modal-backdrop" onClick={() => setShowResultModal(false)}>
          <div
            className="result-modal glass-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="result-trophy">
              {gameResult.winner === 'draw' ? '🤝' : '🏆'}
            </div>
            <h2 className="result-title">{gameResult.title}</h2>
            <p className="result-reason">{gameResult.reason}</p>

            <button
              className="btn-primary big-green"
              onClick={() => {
                setShowResultModal(false);
                openCurrentGameReview();
              }}
            >
              🔍 O‘yinni tahlil qilish (Game Review)
            </button>
            <div className="bottom-btn-row" style={{ marginTop: 8 }}>
              <button
                className="btn-secondary"
                onClick={() => {
                  resetGame();
                  if (gameMode === 'friend') sendRematch();
                }}
              >
                🔄 Qayta o‘ynash
              </button>
              <button
                className="btn-secondary"
                onClick={() => setShowResultModal(false)}
              >
                Taxtani ko‘rish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

