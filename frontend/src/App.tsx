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
import { DailyPuzzleView } from './components/DailyPuzzleView';
import { FriendsView, FriendItem } from './components/FriendsView';
import { ProfileView } from './components/ProfileView';
import { ThemesView } from './components/ThemesView';
import { useChessTheme } from './utils/themeManager';
import { getCoachGameOverComment, getCoachImmediateComment, getCoachRatedComment } from './utils/coachCommentary';
import { GameVariant } from './utils/chessVariants';
import { isSoundMuted, playNotifySound, playSoundForMove, setSoundMuted } from './utils/chessSounds';
import {
  IconBlitz,
  IconBullet,
  IconChessBot,
  IconChessPawnLogo,
  IconDailyCalendar,
  IconDailySun,
  IconDiamondBlue,
  IconFriendsDual,
  IconNavFriends,
  IconNavHistory,
  IconNavProfile,
  IconNavHome,
  IconNavLearn,
  IconNavPuzzles,
  IconPlayTriangle,
  IconPuzzleOrange,
  IconPuzzleRush,
  IconRapid,
  IconStatsBars,
  IconStreakFlame,
  IconCheckCircleGreen,
  IconGearSettings,
  IconHintBulb,
  IconResignFlag,
  IconSoundOff,
  IconSoundOn,
  IconStarReview,
  IconTrophyGold,
  IconUndoArrow,
} from './components/ChessIcons';
import {
  UserHomeProfile,
  isDailyPuzzleSolvedToday,
  loadUserHomeProfile,
  updateRatingAfterGame,
} from './utils/userProfile';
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

type AppScreen = 'home' | 'daily_puzzle' | 'bot_setup' | 'coach_setup' | 'friend_setup' | 'puzzles' | 'learn' | 'profile' | 'themes' | 'history' | 'play' | 'review';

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
  const tgUsername = (tgUser as any)?.username || '';
  const tgPhotoUrl = (tgUser as any)?.photo_url || '';
  const resolvedUserPhoto =
    tgPhotoUrl || (tgUsername ? `https://t.me/i/userpic/320/${tgUsername}.jpg` : '');
  const [topAvatarBroken, setTopAvatarBroken] = useState<boolean>(false);
  const { darkSquareStyle, lightSquareStyle, customPieces } = useChessTheme();
  const [soundOff, setSoundOff] = useState<boolean>(() => isSoundMuted());
  const [challengeBanner, setChallengeBanner] = useState<{
    title: string;
    detail: string;
    notified: boolean;
    roomCode: string;
  } | null>(null);
  const [coachLiveMsg, setCoachLiveMsg] = useState<string>(
    'Bugun shaxmat mahoratingizni oshirish uchun ajoyib kun! Birinchi yurishni qiling.'
  );

  // Taklif havolasi (?room=...) bilan kirilsa darhol o'yinga kiradi; aks holda Bosh sahifa (Home)
  const [screen, setScreen] = useState<AppScreen>(initialUrlRoom ? 'play' : 'home');
  const [gameMode, setGameMode] = useState<'bot' | 'coach' | 'friend'>(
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
  const [homeProfile, setHomeProfile] = useState<UserHomeProfile>(() => loadUserHomeProfile());
  const [showPlaySheet, setShowPlaySheet] = useState<boolean>(false);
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
  const roomStartFenRef = useRef<string>('');
  const evalCacheRef = useRef<Map<string, PositionEval>>(new Map());

  const showToast = useCallback((text: string) => {
    setToastMsg(text);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === text ? null : cur));
    }, 2600);
  }, []);

  useEffect(() => {
    if (!tgUserId) return;
    fetch('/api/users/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tg_id: tgUserId,
        username: tgUsername,
        first_name: tgUserName,
        photo_url: tgPhotoUrl,
        elo: puzzleProfile.elo || 800,
      }),
    }).catch(() => {});
  }, [tgUserId, tgUsername, tgUserName, tgPhotoUrl, puzzleProfile.elo]);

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
          prev.map((item) => {
            if (item.ply === plyIndex) {
              if (gameMode === 'coach' && moverColor === playerBotColor) {
                setCoachLiveMsg(getCoachRatedComment(item.san, rating));
              }
              return { ...item, rating, evalWhiteCp: whiteCp, mateWhite: whiteMate };
            }
            return item;
          })
        );
      } catch {
        // ignore
      }
    },
    [liveEvalEnabled, gameMode, playerBotColor]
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

        playSoundForMove({
          captured: move.captured,
          san: move.san,
          isCheck: next.inCheck(),
          isCheckmate: next.isCheckmate(),
          isStalemate: next.isStalemate() || next.isDraw(),
          isPromotion: Boolean(move.promotion),
          isVictory: move.color === activeColor,
        });

        if (gameMode === 'coach') {
          const isPlayerMv = move.color === playerBotColor;
          setCoachLiveMsg(
            getCoachImmediateComment({
              san: move.san,
              captured: move.captured,
              isCheck: next.inCheck(),
              isCheckmate: next.isCheckmate(),
              isCastle: move.san === 'O-O' || move.san === 'O-O-O',
              isPlayerMove: isPlayerMv,
              moveNumber: Math.floor(plyIndex / 2) + 1,
            })
          );
        }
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
    [selectedTimePreset, checkChessGameOver, evaluateMoveInQueue, gameMode, playerBotColor]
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
    if ((gameMode !== 'bot' && gameMode !== 'coach') || screen !== 'play') return;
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
    (
      presetOverride?: TimePreset,
      targetScreen: AppScreen = 'play',
      startFenOverride?: string
    ) => {
      const preset = presetOverride || selectedTimePreset;
      const fen = startFenOverride !== undefined ? startFenOverride : '';
      roomStartFenRef.current = fen;
      gameSessionRef.current += 1;
      evalCacheRef.current.clear();
      setGame(fen ? new Chess(fen) : new Chess());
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
      setCoachLiveMsg('Ajoyib! Keling, mazmunli o‘yin o‘ynaymiz — birinchi yurishingizni qiling.');
      setWhiteTime(preset.initialSec);
      setBlackTime(preset.initialSec);
    },
    [selectedTimePreset]
  );

  const handleInitMoves = useCallback(
    (moves: IncomingMove[]) => {
      const applyMovesFromFen = (baseFen: string) => {
        roomStartFenRef.current = baseFen;
        const synced = baseFen ? new Chess(baseFen) : new Chess();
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
      };

      if (roomStartFenRef.current) {
        applyMovesFromFen(roomStartFenRef.current);
      } else {
        fetch(`/api/room/${encodeURIComponent(roomId)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => applyMovesFromFen(data?.start_fen || ''))
          .catch(() => applyMovesFromFen(''));
      }
    },
    [checkChessGameOver, roomId]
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
      playNotifySound();
      showToast('Do‘stingiz qo‘shildi! O‘yin boshlandi.');
    }
  }, [screen, gameMode, opponentJoined, showToast]);

  const activeColor = gameMode === 'friend' ? myColor : playerBotColor;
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
      gameMode === 'coach'
        ? `Murabbiy (${currentBotMeta.elo})`
        : gameMode === 'bot'
        ? `${currentBotMeta.name} (${currentBotMeta.elo})`
        : opponentName;

    if (gameMode === 'coach') {
      setCoachLiveMsg(getCoachGameOverComment(outcome));
    }

    const whiteName = mySide === 'w' ? tgUserName : oppLabel;
    const blackName = mySide === 'b' ? tgUserName : oppLabel;

    const record: SavedGameRecord = {
      id: `${Date.now()}-${sessionId}`,
      dateIso: new Date().toISOString(),
      mode: gameMode === 'friend' ? 'friend' : 'bot',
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
    const oppNumericElo =
      gameMode === 'friend' ? 1000 : Number(currentBotMeta.elo) || 1000;
    setHomeProfile(
      updateRatingAfterGame(selectedTimePreset.group, oppNumericElo, outcome)
    );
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
      gameMode !== 'friend'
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

  const handleStartCoachMatch = () => {
    const chosenColor: 'w' | 'b' =
      colorChoice === 'random'
        ? Math.random() < 0.5
          ? 'w'
          : 'b'
        : colorChoice;
    setGameMode('coach');
    setLiveEvalEnabled(true);
    setPlayerBotColor(chosenColor);
    resetGame(TIME_PRESETS[0], 'play');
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

  const handleInviteFriend = (roomOverride?: string) => {
    const targetRoom = typeof roomOverride === 'string' && roomOverride ? roomOverride : roomId;
    const inviteLink = botUsername
      ? `https://t.me/${botUsername}?start=${targetRoom}`
      : `${window.location.origin}/?room=${targetRoom}`;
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
    if (gameMode !== 'friend') {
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
    if (gameMode === 'friend' || !canPlayerMoveNow()) return;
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
    if (gameMode === 'friend' || isBotThinking || game.history().length === 0 || gameResult) {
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
      gameMode === 'coach' ? 'Murabbiy' : gameMode === 'bot' ? currentBotMeta.name : opponentName;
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
    gameMode === 'coach'
      ? `Murabbiy (${currentBotMeta.elo})`
      : gameMode === 'bot'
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
    screen === 'coach_setup' ||
    screen === 'profile' ||
    screen === 'themes' ||
    screen === 'friend_setup' ||
    screen === 'puzzles' ||
    screen === 'learn' ||
    screen === 'history';

  const headerSub =
    screen === 'home'
      ? 'Chess.com uslubidagi Mini App'
      : screen === 'bot_setup'
      ? 'Bot darajasi va vaqtni tanlang'
      : screen === 'coach_setup'
      ? 'Murabbiy bilan o‘ynash (Play Coach)'
      : screen === 'profile'
      ? `${tgUserName} • Profil va Tarix`
      : screen === 'themes'
      ? 'Mavzular • 25 taxta, 25 dona, 25 fon'
      : screen === 'friend_setup'
      ? 'Xona yaratish yoki kod bilan qo‘shilish'
      : screen === 'daily_puzzle'
      ? `Kunlik masala • 🔥 ${homeProfile.dailyPuzzleStreak} kunlik seriya`
      : screen === 'puzzles'
      ? `Puzzles ELO: ${puzzleProfile.elo} • 🔥 ${puzzleProfile.streak}`
      : screen === 'learn'
      ? `Ta'lim • ${learnProgress.completedLessons.length}/80 dars • ${learnProgress.completedOpenings.length}/52 debyut`
      : screen === 'history'
      ? `Jami saqlangan o‘yinlar: ${savedGames.length}`
      : screen === 'review'
      ? 'Stockfish Game Review'
      : gameMode === 'coach'
      ? isBotThinking
        ? 'Murabbiy o‘ylamoqda...'
        : `Murabbiy (${currentBotMeta.elo})`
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
      <header className={`topbar glass-panel ${screen === 'home' ? 'home-topbar' : ''}`}>
        {screen === 'home' ? (
          <>
            <div className="home-top-left">
              <button
                className="home-user-badge home-tg-avatar-btn"
                onClick={() => setScreen('profile')}
                title="Profil"
              >
                {resolvedUserPhoto && !topAvatarBroken ? (
                  <img
                    src={resolvedUserPhoto}
                    alt={tgUserName}
                    className="home-user-photo"
                    onError={() => setTopAvatarBroken(true)}
                  />
                ) : (
                  <img src="/learn/pawn-3d.png" alt="Profil" className="home-user-pawn" />
                )}
              </button>
              <button
                className="streak-pill"
                onClick={() => setScreen('daily_puzzle')}
                title="Kunlik faollik seriyasi"
              >
                <IconStreakFlame size={17} />
                <strong>{homeProfile.dailyStreak}</strong>
              </button>
            </div>

            <div className="home-brand-center">
              <IconChessPawnLogo size={24} />
              <span className="home-brand-name">Chess.uz</span>
            </div>

            <div className="topbar-actions">
              {isAdmin && (
                <button
                  className={`auto-chip ${autoPlayEnabled ? 'active' : ''}`}
                  onClick={() => setAutoPlayEnabled((v) => !v)}
                  title="Admin Auto-Play"
                >
                  <IconBlitz size={14} />
                </button>
              )}
              <button
                className="diamond-pill"
                onClick={() => setScreen('puzzles')}
                title="Puzzles reytingi"
              >
                <IconDiamondBlue size={16} />
                <strong>{puzzleProfile.elo}</strong>
              </button>
              <button
                className="icon-chip-svg"
                onClick={handleOpenFriendLobby}
                title="Do‘stlar"
              >
                <IconFriendsDual size={22} />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="topbar-left">
              <button
                className="back-circle-btn"
                onClick={() => {
                  if (screen === 'review' && reviewContext) {
                    setScreen(reviewContext.returnTo);
                  } else if (screen === 'themes') {
                    setScreen('profile');
                  } else {
                    setScreen('home');
                  }
                }}
                title="Ortga"
              >
                ←
              </button>
              <div className="topbar-text">
                <div className="topbar-title">Chess.uz</div>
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
                    onClick={() => {
                      const next = !soundOff;
                      setSoundOff(next);
                      setSoundMuted(next);
                    }}
                    title={soundOff ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
                  >
                    {soundOff ? <IconSoundOff size={17} /> : <IconSoundOn size={17} />}
                  </button>
                  <button
                    className="icon-chip"
                    onClick={() =>
                      setScreen(gameMode === 'coach' ? 'coach_setup' : gameMode === 'bot' ? 'bot_setup' : 'friend_setup')
                    }
                    title="Sozlamalar"
                  >
                    <IconGearSettings size={17} />
                  </button>
                  <button
                    className="mode-btn rv-top-btn"
                    onClick={openCurrentGameReview}
                    disabled={game.history().length === 0}
                  >
                    <IconStarReview size={15} />
                    <span>Tahlil</span>
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </header>

      {toastMsg && <div className="glass-toast">{toastMsg}</div>}

      {challengeBanner && (
        <div
          className={`cc-sent-banner ${challengeBanner.notified ? 'ok' : 'warn'}`}
        >
          <IconCheckCircleGreen size={24} />
          <div className="cc-sent-banner-text">
            <strong>{challengeBanner.title}</strong>
            <small>{challengeBanner.detail}</small>
          </div>
          {!challengeBanner.notified && (
            <button
              className="cc-sent-share-btn"
              onClick={() => handleInviteFriend(challengeBanner.roomCode)}
            >
              Yuborish
            </button>
          )}
          <button
            className="cc-sent-close-btn"
            onClick={() => setChallengeBanner(null)}
            title="Yopish"
          >
            ✕
          </button>
        </div>
      )}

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

      {/* ==================== 1. BOSH SAHIFA (CHESS.COM STYLE HOME) ==================== */}
      {screen === 'home' && (
        <div className="home-screen chesscom-home">
          {/* Davom etayotgan partiya banneri */}
          {game.history().length > 0 && !gameResult && (
            <button
              className="resume-banner glass-panel"
              onClick={() => setScreen('play')}
            >
              <div>
                <strong>Davom etayotgan o‘yin</strong>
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

          {/* 1. CHESS.COM TOP HERO CAROUSEL (Puzzles Banner + Daily Puzzle + Bots + Coach + Rush) */}
          <div className="cc-quick-scroll cc-hero-scroll">
            {/* Featured Puzzles Hero Card (matches Chess.com screenshot!) */}
            <div
              className="cc-hero-banner"
              onClick={() => setScreen('puzzles')}
              role="button"
              tabIndex={0}
            >
              <div className="cc-hero-bg-grid" />
              <img
                src="/learn/pawn-3d.png"
                alt=""
                className="cc-hero-3d-piece"
              />
              <div className="cc-hero-top">
                <span className="cc-hero-badge">
                  <IconDiamondBlue size={16} />
                  <span>{puzzleProfile.elo}</span>
                </span>
                <span className="cc-hero-title">Puzzles</span>
              </div>
              <div className="cc-hero-bottom">
                <div className="cc-hero-stat">
                  <span className="cc-hero-points">
                    {puzzleProfile.solvedCount} ta yechildi
                  </span>
                  <span className="cc-hero-streak">
                    <IconStreakFlame size={14} /> {puzzleProfile.streak}
                  </span>
                  <div className="cc-hero-bar">
                    <div
                      className="cc-hero-bar-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(12, ((puzzleProfile.elo % 200) / 200) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="cc-hero-solve-btn">Yechish!</span>
              </div>
            </div>

            {/* Daily Puzzle Card */}
            <button
              className={`cc-quick-card cc-dark-card ${
                isDailyPuzzleSolvedToday(homeProfile) ? 'solved-day' : ''
              }`}
              onClick={() => setScreen('daily_puzzle')}
            >
              <IconDailyCalendar size={42} />
              <div className="cc-quick-title">Kunlik masala</div>
              <div className="cc-quick-sub">
                {isDailyPuzzleSolvedToday(homeProfile)
                  ? `Yechildi • ${homeProfile.dailyPuzzleStreak} kun`
                  : `${homeProfile.dailyPuzzleStreak} kunlik seriya`}
              </div>
            </button>

            {/* Play Bots Card */}
            <button
              className="cc-quick-card cc-dark-card"
              onClick={() => setScreen('bot_setup')}
            >
              <IconChessBot size={42} />
              <div className="cc-quick-title">Botlar bilan</div>
              <div className="cc-quick-sub">
                {currentBotMeta.name} ({currentBotMeta.elo})
              </div>
            </button>

            {/* Play Coach Card */}
            <button
              className="cc-quick-card cc-dark-card"
              onClick={() => setScreen('coach_setup')}
            >
              <div className="cc-coach-frame">
                <img src="/learn/coach.png" alt="Murabbiy" className="cc-coach-thumb" />
              </div>
              <div className="cc-quick-title">Murabbiy</div>
              <div className="cc-quick-sub">Jonli tahlil ON</div>
            </button>

            {/* Puzzle Rush Card */}
            <button
              className="cc-quick-card cc-dark-card"
              onClick={() => setScreen('puzzles')}
            >
              <IconPuzzleRush size={42} />
              <div className="cc-quick-title">Puzzle Rush</div>
              <div className="cc-quick-sub">Rekord: {puzzleProfile.bestRush3}</div>
            </button>
          </div>

          {/* 2. REYTINGLAR (CHESS.COM EXACT SCROLLABLE CARDS: Bullet, Rapid, Blitz, Daily, Puzzles, Barchasi) */}
          <div className="cc-section-block">
            <div className="cc-section-header">
              <h3>Reytinglar</h3>
              <button className="cc-view-all" onClick={() => setScreen('profile')}>
                Barchasi ›
              </button>
            </div>

            <div className="cc-ratings-scroll">
              <button
                className="cc-rating-tile cc-dark-card"
                onClick={() => {
                  setTimePresetId('1+0');
                  setScreen('bot_setup');
                }}
              >
                <IconBullet size={38} />
                <div className="cc-rating-val">
                  {homeProfile.ratings.bullet.games > 0
                    ? homeProfile.ratings.bullet.elo
                    : '—'}
                </div>
                <div className="cc-rating-label">Bullet</div>
              </button>

              <button
                className="cc-rating-tile cc-dark-card"
                onClick={() => {
                  setTimePresetId('10+0');
                  setScreen('bot_setup');
                }}
              >
                <IconRapid size={38} />
                <div className="cc-rating-val">
                  {homeProfile.ratings.rapid.games > 0
                    ? homeProfile.ratings.rapid.elo
                    : '—'}
                </div>
                <div className="cc-rating-label">Rapid</div>
              </button>

              <button
                className="cc-rating-tile cc-dark-card"
                onClick={() => {
                  setTimePresetId('5+0');
                  setScreen('bot_setup');
                }}
              >
                <IconBlitz size={38} />
                <div className="cc-rating-val">
                  {homeProfile.ratings.blitz.games > 0
                    ? homeProfile.ratings.blitz.elo
                    : '—'}
                </div>
                <div className="cc-rating-label">Blitz</div>
              </button>

              <button
                className="cc-rating-tile cc-dark-card"
                onClick={() => setScreen('daily_puzzle')}
              >
                <IconDailySun size={38} />
                <div className="cc-rating-val">
                  {homeProfile.dailyPuzzleStreak > 0
                    ? `${homeProfile.dailyPuzzleStreak}k`
                    : '—'}
                </div>
                <div className="cc-rating-label">Kunlik</div>
              </button>

              <button
                className="cc-rating-tile cc-dark-card"
                onClick={() => setScreen('puzzles')}
              >
                <IconPuzzleOrange size={38} />
                <div className="cc-rating-val">{puzzleProfile.elo}</div>
                <div className="cc-rating-label">Puzzles</div>
              </button>

              <button
                className="cc-rating-tile cc-dark-card"
                onClick={() => setScreen('profile')}
              >
                <IconStatsBars size={38} />
                <div className="cc-rating-val">{stats.total}</div>
                <div className="cc-rating-label">Statistika</div>
              </button>
            </div>
          </div>

          {/* 3. TA'LIM (LEARN) DAVOM ETTIRISH KARTASI */}
          <button
            className="cc-learn-strip cc-dark-card"
            onClick={() => setScreen('learn')}
          >
            <img src="/learn/coach.png" alt="" className="cc-learn-avatar" />
            <div className="cc-learn-meta">
              <div className="cc-learn-title">Shaxmat Akademiyasi</div>
              <div className="cc-learn-sub">
                {learnProgress.completedLessons.length}/80 dars •{' '}
                {learnProgress.completedOpenings.length}/52 debyut
              </div>
              <div className="cc-learn-bar">
                <div
                  className="cc-learn-bar-fill"
                  style={{
                    width: `${Math.max(
                      4,
                      Math.round(
                        ((learnProgress.completedLessons.length +
                          learnProgress.completedOpenings.length) /
                          132) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
            <span className="action-chevron">›</span>
          </button>

          {/* 4. DO'STLAR & SO'NGGI PARTIYALAR */}
          <div className="cc-section-block">
            <div className="cc-section-header">
              <h3>
                Do‘stlar va Partiyalar{' '}
                <span className="cc-count-chip">{savedGames.length}</span>
              </h3>
              <button className="cc-view-all" onClick={() => setScreen('profile')}>
                Barchasi ›
              </button>
            </div>

            <div className="cc-friends-scroll">
              <button
                className="cc-friend-card invite cc-dark-card"
                onClick={handleOpenFriendLobby}
              >
                <div className="cc-friend-avatar invite">
                  <IconFriendsDual size={30} />
                </div>
                <div className="cc-friend-name">Do‘st taklif</div>
                <div className="cc-friend-status">Havola / Kod</div>
                <span className="cc-challenge-pill">Taklif qilish</span>
              </button>

              {savedGames.slice(0, 5).map((rec) => (
                <button
                  key={rec.id}
                  className="cc-friend-card cc-dark-card"
                  onClick={() => openSavedGameReview(rec, 'home')}
                >
                  <div className={`cc-friend-avatar ${rec.outcome}`}>
                    {rec.mode === 'bot' ? (
                      <IconChessBot size={30} />
                    ) : (
                      <img src="/learn/knight-3d.png" alt="" className="cc-friend-piece" />
                    )}
                  </div>
                  <div className="cc-friend-name">{rec.opponentName}</div>
                  <div className="cc-friend-status">
                    {rec.outcome === 'win' && <IconTrophyGold size={12} />}
                    <span>
                      {rec.outcome === 'win'
                        ? 'G‘alaba'
                        : rec.outcome === 'loss'
                        ? 'Mag‘lubiyat'
                        : 'Durang'}{' '}
                      • {rec.timeLabel}
                    </span>
                  </div>
                  <span className="cc-challenge-pill review">Tahlil ›</span>
                </button>
              ))}

              {savedGames.length === 0 &&
                DIFFICULTY_LABELS.slice(0, 3).map((bot, idx) => (
                  <button
                    key={bot.id}
                    className="cc-friend-card cc-dark-card"
                    onClick={() => {
                      setBotLevel(bot.id);
                      setGameMode('bot');
                      setPlayerBotColor('w');
                      resetGame(selectedTimePreset, 'play');
                    }}
                  >
                    <div className="cc-friend-avatar">
                      <img
                        src={
                          idx === 0
                            ? '/learn/pawn-3d.png'
                            : idx === 1
                            ? '/learn/knight-3d.png'
                            : '/learn/queen-3d.png'
                        }
                        alt=""
                        className="cc-friend-piece"
                      />
                    </div>
                    <div className="cc-friend-name">{bot.name}</div>
                    <div className="cc-friend-status">{bot.elo} ELO</div>
                    <span className="cc-challenge-pill">O‘ynash</span>
                  </button>
                ))}
            </div>
          </div>

          {/* 5. CHESS.COM BIG GREEN PLAY BUTTON (cleanly above bottom nav!) */}
          <button
            className="btn-primary big-green cc-play-cta"
            onClick={() => setShowPlaySheet(true)}
          >
            <IconPlayTriangle size={17} />
            <span>O‘ynash</span>
          </button>
        </div>
      )}

      {/* ==================== 1.5 KUNLIK MASALA (DAILY PUZZLE) ==================== */}
      {screen === 'daily_puzzle' && (
        <DailyPuzzleView
          homeProfile={homeProfile}
          onHomeProfileChange={(hp) => setHomeProfile(hp)}
          onBackHome={() => setScreen('home')}
          onOpenPuzzles={() => setScreen('puzzles')}
          onAnalyzePgn={(pgn, title) => {
            setReviewContext({
              pgn,
              whiteName: 'Oqlar',
              blackName: 'Qoralar',
              winnerTitle: title,
              returnTo: 'daily_puzzle',
            });
            setScreen('review');
          }}
        />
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

      {/* ==================== 2.5 MURABBIY BILAN O'YNASH (PLAY COACH SETUP) ==================== */}
      {screen === 'coach_setup' && (
        <div className="setup-screen coach-setup-screen">
          <div className="coach-row">
            <div className="coach-avatar-img-wrap">
              <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
            </div>
            <div className="coach-bubble cc-white-bubble">
              <div className="coach-text">
                Bugun shaxmat mahoratingizni oshirish uchun ajoyib kun! Keling, birga o‘yin boshlaymiz.
              </div>
            </div>
          </div>

          <div
            className="board-glass-frame"
            style={{ width: boardSize + 8, height: boardSize + 8, margin: '0 auto' }}
          >
            <Chessboard
              boardWidth={boardSize}
              position={new Chess().fen()}
              boardOrientation={colorChoice === 'b' ? 'black' : 'white'}
              arePiecesDraggable={false}
              customDarkSquareStyle={darkSquareStyle}
              customLightSquareStyle={lightSquareStyle}
              customPieces={customPieces}
            />
          </div>

          <div className="coach-setup-controls">
            <select
              className="coach-level-select"
              value={botLevel}
              onChange={(e) => setBotLevel(e.target.value as BotDifficulty)}
            >
              {DIFFICULTY_LABELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {lvl.name} ({lvl.elo} ELO)
                </option>
              ))}
            </select>

            <div className="coach-color-btns">
              <button
                className={colorChoice === 'w' ? 'active' : ''}
                onClick={() => setColorChoice('w')}
                title="Oqlar"
              >
                ♔
              </button>
              <button
                className={colorChoice === 'random' ? 'active' : ''}
                onClick={() => setColorChoice('random')}
                title="Tasodifiy"
              >
                ?
              </button>
              <button
                className={colorChoice === 'b' ? 'active' : ''}
                onClick={() => setColorChoice('b')}
                title="Qoralar"
              >
                ♚
              </button>
            </div>
          </div>

          <button
            className="btn-primary big-green cc-play-cta"
            onClick={handleStartCoachMatch}
          >
            <IconPlayTriangle size={17} />
            <span>O‘ynash (Play Coach)</span>
          </button>
        </div>
      )}

      {/* ==================== 3. DO'STLAR (CHESS.COM FRIENDS) ==================== */}
      {screen === 'friend_setup' && (
        <FriendsView
          tgUserId={tgUserId}
          tgUserName={tgUserName}
          roomId={roomId}
          opponentJoined={opponentJoined}
          copiedNotice={copiedNotice}
          selectedTimeLabel={selectedTimePreset.label}
          onInviteLink={() => handleInviteFriend()}
          onJoinCode={(code) => {
            const cleaned = code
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
          }}
          onOpenRoomBoard={() => setScreen('play')}
          onChallengeFriend={async (
            friend: FriendItem,
            _color,
            timeId,
            variant: GameVariant,
            startFen: string
          ) => {
            const freshRoom = generateRoomCode();
            const preset = TIME_PRESETS.find((t) => t.id === timeId) || selectedTimePreset;
            setTimePresetId(preset.id);
            setGameMode('friend');
            setRoomId(freshRoom);
            resetGame(preset, 'play', startFen);

            if (startFen) {
              fetch('/api/room/meta', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  room_id: freshRoom,
                  start_fen: startFen,
                  variant,
                }),
              }).catch(() => {});
            }

            const targetTag = friend.username ? `@${friend.username}` : friend.name;
            const variantLabel =
              variant === 'chess960'
                ? 'Chess960'
                : variant === 'odds'
                ? 'Balanced / Odds'
                : 'Standard';
            const groupLabel =
              preset.group !== 'none'
                ? `${preset.group.charAt(0).toUpperCase()}${preset.group.slice(1)}`
                : '';
            const detailText = `${preset.label}${groupLabel ? ` (${groupLabel})` : ''} • ${variantLabel}`;

            playNotifySound();
            try {
              const res = await fetch('/api/friends/challenge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  friend_tg_id: friend.tg_id,
                  friend_username: friend.username,
                  friend_name: friend.name,
                  room_id: freshRoom,
                  sender_name: tgUserName,
                  sender_username: tgUsername,
                  time_label: preset.label,
                  time_group: preset.group,
                  variant,
                  start_fen: startFen,
                }),
              });
              const d = await res.json();
              if (d.notified) {
                setChallengeBanner({
                  title: `${targetTag} ga xabar yuborildi!`,
                  detail: `${detailText} • Raqib kirishi kutilmoqda`,
                  notified: true,
                  roomCode: freshRoom,
                });
                return;
              }
            } catch {
              // handled below
            }
            setChallengeBanner({
              title: `${targetTag} hali botga kirmagan`,
              detail: `${detailText} • Havolani Telegram’da yuboring`,
              notified: false,
              roomCode: freshRoom,
            });
          }}
          onShowToast={showToast}
        />
      )}

      {/* ==================== 3.5 PUZZLES & PUZZLE RUSH ==================== */}
      {screen === 'puzzles' && (
        <PuzzlesView
          onProfileChange={(p) => setPuzzleProfile(p)}
          onOpenDailyPuzzle={() => setScreen('daily_puzzle')}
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
          onPlayCoach={() => setScreen('coach_setup')}
          onProgressChange={(lp) => setLearnProgress(lp)}
        />
      )}

      {/* ==================== 4. PROFIL VA O'YINLAR TARIXI ==================== */}
      {(screen === 'profile' || screen === 'history') && (
        <ProfileView
          tgUserId={tgUserId}
          tgUserName={tgUserName}
          tgUsername={tgUsername}
          userPhotoUrl={resolvedUserPhoto}
          homeProfile={homeProfile}
          puzzleProfile={puzzleProfile}
          savedGames={savedGames}
          onOpenFriends={handleOpenFriendLobby}
          onOpenThemes={() => setScreen('themes')}
          onOpenPuzzles={() => setScreen('puzzles')}
          onOpenBotSetup={(tid) => {
            if (tid) setTimePresetId(tid);
            setScreen('bot_setup');
          }}
          onReviewGame={(rec) => openSavedGameReview(rec, 'profile')}
          onDeleteGame={(id) => setSavedGames(deleteGameFromHistory(id))}
          onClearHistory={() => {
            setSavedGames(clearGameHistory());
            showToast('Tarix tozalandi');
          }}
          onAddFriendFromHistory={async (name) => {
            if (!tgUserId) {
              showToast('Telegram orqali kirilganda ishlaydi');
              return;
            }
            try {
              await fetch('/api/friends/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  tg_id: tgUserId,
                  name,
                  sender_name: tgUserName,
                }),
              });
              showToast(`${name} do‘stlarga qo‘shildi!`);
            } catch {
              showToast('Xato yuz berdi');
            }
          }}
        />
      )}

      {/* ==================== 4.5 MAVZULAR (CHESS.COM THEMES) ==================== */}
      {screen === 'themes' && (
        <ThemesView onShowToast={showToast} />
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
              <button className="mini-invite-btn" onClick={() => handleInviteFriend()}>
                {copiedNotice ? '✅ Nusxalandi' : '🤝 Havola yuborish'}
              </button>
            </div>
          )}

          {gameMode === 'coach' && (
            <div className="coach-row play-coach-row">
              <div className="coach-avatar-img-wrap">
                <img src="/learn/coach.png" alt="Murabbiy" className="coach-avatar-img" />
              </div>
              <div className="coach-bubble cc-white-bubble">
                <div className="coach-text">{coachLiveMsg}</div>
              </div>
            </div>
          )}

          {gameMode !== 'coach' && (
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

          )}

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
                customDarkSquareStyle={darkSquareStyle}
                customLightSquareStyle={lightSquareStyle}
              customPieces={customPieces}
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
              <IconNavHome size={20} />
              <small>Menyu</small>
            </button>
            <button
              className="dock-btn"
              onClick={() => setShowResignDrawModal(true)}
              disabled={gameResult !== null}
            >
              <IconResignFlag size={20} />
              <small>Taslim</small>
            </button>
            {gameMode !== 'friend' && (
              <>
                <button
                  className="dock-btn"
                  onClick={handleHint}
                  disabled={!canPlayerMoveNow()}
                >
                  <IconHintBulb size={20} />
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
                  <IconUndoArrow size={20} />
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

      {/* PASTKI NAVIGATSIYA PANELI (Chess.com monoxrom SVG ikonkalari) */}
      {isLobbyScreen && (
        <nav className="lobby-nav lobby-nav-5 cc-bottom-nav">
          <button
            className={`lobby-nav-btn cc-nav-btn ${screen === 'home' ? 'active' : ''}`}
            onClick={() => setScreen('home')}
          >
            <IconNavHome size={22} />
            <small>Bosh</small>
          </button>
          <button
            className={`lobby-nav-btn cc-nav-btn ${screen === 'puzzles' ? 'active' : ''}`}
            onClick={() => setScreen('puzzles')}
          >
            <IconNavPuzzles size={22} />
            <small>Puzzles</small>
          </button>
          <button
            className={`lobby-nav-btn cc-nav-btn ${screen === 'learn' ? 'active' : ''}`}
            onClick={() => setScreen('learn')}
          >
            <IconNavLearn size={22} />
            <small>Ta&apos;lim</small>
          </button>
          <button
            className={`lobby-nav-btn cc-nav-btn ${screen === 'friend_setup' ? 'active' : ''}`}
            onClick={handleOpenFriendLobby}
          >
            <IconNavFriends size={22} />
            <small>Do‘st</small>
          </button>
          <button
            className={`lobby-nav-btn cc-nav-btn ${
              screen === 'profile' || screen === 'themes' || screen === 'history' ? 'active' : ''
            }`}
            onClick={() => setScreen('profile')}
          >
            <IconNavProfile size={22} />
            <small>Profil</small>
          </button>
        </nav>
      )}

      {/* O'YNASH TANLOV OYNASI (CHESS.COM PLAY SHEET) */}
      {showPlaySheet && (
        <div
          className="modal-backdrop"
          onClick={() => setShowPlaySheet(false)}
        >
          <div
            className="result-modal glass-panel play-sheet-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="modal-heading">♟ Qanday o‘ynaymiz?</h3>
            <div className="modal-stack">
              <button
                className="btn-primary big-green"
                onClick={() => {
                  setShowPlaySheet(false);
                  setGameMode('bot');
                  setPlayerBotColor('w');
                  resetGame(selectedTimePreset, 'play');
                }}
              >
                ⚡ Tezkor o‘yin ({currentBotMeta.name} • {selectedTimePreset.label})
              </button>
              <button
                className="btn-glass-accent"
                onClick={() => {
                  setShowPlaySheet(false);
                  setScreen('coach_setup');
                }}
              >
                🧑‍🏫 Murabbiy bilan o‘ynash (Play Coach)
              </button>
              <button
                className="btn-glass-accent"
                onClick={() => {
                  setShowPlaySheet(false);
                  setScreen('bot_setup');
                }}
              >
                🤖 Bot darajasi va vaqt tanlash
              </button>
              <button
                className="btn-glass-accent"
                onClick={() => {
                  setShowPlaySheet(false);
                  handleOpenFriendLobby();
                }}
              >
                🤝 Do‘st bilan onlayn o‘ynash
              </button>
              <button
                className="btn-secondary"
                onClick={() => setShowPlaySheet(false)}
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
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

