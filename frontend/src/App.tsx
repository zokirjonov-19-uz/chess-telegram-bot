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
import { EvalBar } from './components/EvalBar';
import { MoveBadge, BADGE_META } from './components/MoveBadge';
import { StockfishEngine, BotDifficulty } from './engine/stockfishEngine';
import {
  classifyMove,
  EngineEval,
  MoveRating,
} from './engine/moveClassifier';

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

const DIFFICULTY_LABELS: { id: BotDifficulty; name: string; elo: string; avatar: string }[] = [
  { id: 'easy', name: 'Oson', elo: '600', avatar: '🙂' },
  { id: 'medium', name: 'O‘rtacha', elo: '1100', avatar: '😎' },
  { id: 'hard', name: 'Qiyin', elo: '1600', avatar: '🧠' },
  { id: 'master', name: 'Master', elo: '2400', avatar: '👑' },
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
  to: Square;
  rating?: MoveRating;
}

export default function App() {
  const initialUrlRoom = new URLSearchParams(window.location.search).get('room');
  const tgUserName =
    window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Siz';

  const [gameMode, setGameMode] = useState<'bot' | 'friend'>(
    initialUrlRoom ? 'friend' : 'bot'
  );
  const [roomId, setRoomId] = useState<string>(() => initialUrlRoom || generateRoomCode());

  const [showSetup, setShowSetup] = useState<boolean>(!initialUrlRoom);
  const [botLevel, setBotLevel] = useState<BotDifficulty>('medium');
  const [colorChoice, setColorChoice] = useState<'w' | 'b' | 'random'>('w');
  const [playerBotColor, setPlayerBotColor] = useState<'w' | 'b'>('w');
  const [timePresetId, setTimePresetId] = useState<string>('5+0');
  const [liveEvalEnabled, setLiveEvalEnabled] = useState<boolean>(true);

  const selectedTimePreset = useMemo(
    () => TIME_PRESETS.find((t) => t.id === timePresetId) || TIME_PRESETS[0],
    [timePresetId]
  );

  const [game, setGame] = useState(() => new Chess());
  const [screen, setScreen] = useState<'play' | 'review'>('play');
  const [gameResult, setGameResult] = useState<GameResultState | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);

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
  const evalJobIdRef = useRef<number>(0);

  useEffect(() => {
    botEngineRef.current = new StockfishEngine();
    evalEngineRef.current = new StockfishEngine();
    return () => {
      botEngineRef.current?.terminate();
      evalEngineRef.current?.terminate();
    };
  }, []);

  const finishGame = useCallback((res: GameResultState) => {
    setGameResult(res);
    setShowResultModal(true);
    setSelectedSquare(null);
    setLegalTargets([]);
    setHintArrow([]);
  }, []);

  // Vaqt tugashini kuzatish
  useEffect(() => {
    if (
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
  }, [whiteTime, blackTime, gameResult, selectedTimePreset, game, finishGame]);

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

  const evaluateLastMoveLive = useCallback(
    async (
      fenBefore: string,
      fenAfter: string,
      playedUci: string,
      moverColor: 'w' | 'b',
      plyIndex: number,
      openingLine: string
    ) => {
      if (!liveEvalEnabled) return;
      const jobId = ++evalJobIdRef.current;

      if (!evalEngineRef.current) {
        evalEngineRef.current = new StockfishEngine();
      }
      const engine = evalEngineRef.current;

      try {
        const beforeRes = await engine.evaluatePosition(fenBefore, 10);
        if (jobId !== evalJobIdRef.current) return;

        const afterChess = new Chess(fenAfter);
        let afterBest: EngineEval = { uci: '', cp: 0 };

        if (afterChess.isCheckmate()) {
          afterBest = { uci: '', mate: -1 };
        } else if (afterChess.isDraw() || afterChess.isStalemate()) {
          afterBest = { uci: '', cp: 0 };
        } else {
          const afterRes = await engine.evaluatePosition(fenAfter, 10);
          if (jobId !== evalJobIdRef.current) return;
          if (afterRes.bestMove) afterBest = afterRes.bestMove;
        }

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
            item.ply === plyIndex ? { ...item, rating } : item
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
            to,
          },
        ]);

        setSelectedSquare(null);
        setLegalTargets([]);
        setHintArrow([]);

        checkChessGameOver(next);
        evaluateLastMoveLive(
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
    [selectedTimePreset, checkChessGameOver, evaluateLastMoveLive]
  );

  useEffect(() => {
    if (
      screen !== 'play' ||
      showSetup ||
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
  }, [game, screen, showSetup, gameResult, selectedTimePreset]);

  useEffect(() => {
    if (gameMode !== 'bot' || screen !== 'play' || showSetup) return;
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
  }, [game, gameMode, playerBotColor, botLevel, screen, showSetup, gameResult, applyMoveToGame]);

  const resetGame = useCallback(
    (presetOverride?: TimePreset) => {
      const preset = presetOverride || selectedTimePreset;
      evalJobIdRef.current++;
      setGame(new Chess());
      setGameResult(null);
      setShowResultModal(false);
      setScreen('play');
      setIsBotThinking(false);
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
              to: mv.to as Square,
            });
          }
        } catch {
          break;
        }
      }
      setLiveBadges(badges);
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

  const {
    myColor,
    status: socketStatus,
    opponentJoined,
    botUsername,
    sendMove,
    sendResign,
    sendRematch,
    sendGameOver,
  } = useChessSocket({
    roomId,
    enabled: gameMode === 'friend',
    onInitMoves: handleInitMoves,
    onOpponentMove: handleOpponentMove,
    onOpponentResign: handleOpponentResign,
    onRematch: () => resetGame(),
  });

  const activeColor = gameMode === 'bot' ? playerBotColor : myColor;

  const canPlayerMoveNow = () => {
    if (gameResult !== null || game.isGameOver() || isBotThinking) return false;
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

  const handleStartMatch = () => {
    const chosenColor: 'w' | 'b' =
      colorChoice === 'random'
        ? Math.random() < 0.5
          ? 'w'
          : 'b'
        : colorChoice;
    setPlayerBotColor(chosenColor);
    resetGame(selectedTimePreset);
    setShowSetup(false);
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

  const handleResign = () => {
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

  const handleHint = async () => {
    if (!canPlayerMoveNow()) return;
    if (!evalEngineRef.current) evalEngineRef.current = new StockfishEngine();
    const res = await evalEngineRef.current.evaluatePosition(game.fen(), 11);
    const uci = res.bestMove?.uci;
    if (uci && uci.length >= 4) {
      setHintArrow([
        [
          uci.slice(0, 2) as Square,
          uci.slice(2, 4) as Square,
          'rgba(247, 198, 49, 0.9)',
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
    setSelectedSquare(null);
    setLegalTargets([]);
    setHintArrow([]);
    setGame(next);
  };

  const historyVerbose = game.history({ verbose: true });
  const lastMove = historyVerbose[historyVerbose.length - 1];
  const lastBadge = liveBadges[liveBadges.length - 1];

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};

    if (lastMove) {
      const tint =
        lastBadge?.rating && liveEvalEnabled
          ? BADGE_META[lastBadge.rating].squareTint
          : 'rgba(205, 210, 106, 0.52)';
      styles[lastMove.from] = { backgroundColor: tint };
      styles[lastMove.to] = { backgroundColor: tint };
    }

    if (selectedSquare) {
      styles[selectedSquare] = {
        backgroundColor: 'rgba(255, 235, 80, 0.65)',
      };
    }

    for (const target of legalTargets) {
      styles[target.to] = {
        ...styles[target.to],
        backgroundImage: target.isCapture
          ? 'radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.34) 60%, rgba(0, 0, 0, 0.34) 74%, transparent 76%)'
          : 'radial-gradient(circle, rgba(0, 0, 0, 0.28) 23%, transparent 25%)',
      };
    }

    if (game.inCheck()) {
      const kingSq = findKingSquare(game, game.turn());
      if (kingSq) {
        styles[kingSq] = {
          backgroundImage:
            'radial-gradient(circle, rgba(255, 45, 45, 0.96) 0%, rgba(215, 20, 20, 0.85) 56%, rgba(160, 0, 0, 0.45) 100%)',
        };
      }
    }

    return styles;
  }, [game, lastMove, lastBadge, liveEvalEnabled, selectedSquare, legalTargets]);

  const overlayState: BoardOverlayState = useMemo(() => {
    const res: BoardOverlayState = {};
    if (liveEvalEnabled && lastBadge?.rating && !gameResult) {
      res.badgeSquare = lastBadge.to;
      res.badgeRating = lastBadge.rating;
    }
    if (gameResult && gameResult.winner !== 'draw') {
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
  }, [liveEvalEnabled, lastBadge, gameResult, game]);

  const boardSize = Math.min(368, window.innerWidth - 20);
  const currentBotMeta = DIFFICULTY_LABELS.find((d) => d.id === botLevel)!;
  const materialDiff = getMaterialDiff(game);

  const isBoardFlipped = activeColor === 'b';
  const topColor: 'w' | 'b' = isBoardFlipped ? 'w' : 'b';
  const bottomColor: 'w' | 'b' = isBoardFlipped ? 'b' : 'w';

  const topName =
    gameMode === 'bot'
      ? `${currentBotMeta.name} (${currentBotMeta.elo})`
      : 'Raqib';
  const bottomName = tgUserName;

  const topTime = topColor === 'w' ? whiteTime : blackTime;
  const bottomTime = bottomColor === 'w' ? whiteTime : blackTime;
  const topMat = topColor === 'w' ? materialDiff : -materialDiff;
  const bottomMat = bottomColor === 'w' ? materialDiff : -materialDiff;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <span className="logo-pawn">♟</span>
          <div>
            <div className="topbar-title">Chess Bot</div>
            <div className="topbar-sub">
              {gameMode === 'bot'
                ? isBotThinking
                  ? `${currentBotMeta.name} o‘ylamoqda...`
                  : `Bot: ${currentBotMeta.name} (${currentBotMeta.elo})`
                : `${socketStatus} • ${roomId}`}
            </div>
          </div>
        </div>
        <div className="topbar-actions">
          {screen === 'play' && (
            <button
              className="icon-chip"
              onClick={() => setShowSetup((v) => !v)}
              title="Sozlamalar"
            >
              ⚙
            </button>
          )}
          <button
            className="mode-btn"
            onClick={() => setScreen(screen === 'play' ? 'review' : 'play')}
            disabled={game.history().length === 0}
          >
            {screen === 'play' ? '📊 Review' : '♟ Taxta'}
          </button>
        </div>
      </header>

      {screen === 'play' && showSetup ? (
        <div className="setup-screen">
          <div className="segment-tabs">
            <button
              className={`segment-btn ${gameMode === 'bot' ? 'active' : ''}`}
              onClick={() => setGameMode('bot')}
            >
              🤖 Bot bilan
            </button>
            <button
              className={`segment-btn ${gameMode === 'friend' ? 'active' : ''}`}
              onClick={() => {
                if (!initialUrlRoom) setRoomId(generateRoomCode());
                setGameMode('friend');
              }}
            >
              🤝 Do‘st bilan
            </button>
          </div>

          {gameMode === 'bot' ? (
            <div className="card">
              <div className="card-title">🤖 BOT DARAJASI VA RANG</div>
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
          ) : (
            <div className="card">
              <div className="card-title">🤝 DO‘ST BILAN O‘YNASH</div>
              <div className="invite-info">
                <span>Xona kodi: {roomId}</span>
                <small>{opponentJoined ? '✅ Raqib ulandi' : '⏳ Kutilmoqda'}</small>
              </div>
              <button className="btn-invite" onClick={handleInviteFriend}>
                {copiedNotice ? '✅ Havola nusxalandi!' : '🔗 Taklif havolasini yuborish'}
              </button>
            </div>
          )}

          <div className="card">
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

          <button className="btn-primary big-green" onClick={handleStartMatch}>
            ▶ Play (O‘yinni boshlash)
          </button>
        </div>
      ) : screen === 'play' ? (
        <div className="play-container">
          <EvalBar
            evalWhiteCp={liveEvalWhiteCp}
            mateIn={liveMateWhite}
            orientation="horizontal"
          />

          {gameMode === 'friend' && !opponentJoined && (
            <div className="mini-invite-row">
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
            <div style={{ width: boardSize, height: boardSize, position: 'relative' }}>
              <Chessboard
                boardWidth={boardSize}
                position={game.fen()}
                boardOrientation={isBoardFlipped ? 'black' : 'white'}
                onPieceDrop={onDrop}
                onSquareClick={onSquareClick}
                customDarkSquareStyle={{ backgroundColor: '#769656' }}
                customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
                customSquareStyles={customSquareStyles}
                customArrows={hintArrow}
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
                  className={`clock-box white-clock ${
                    game.turn() === bottomColor && !gameResult ? 'active' : ''
                  } ${bottomTime < 15 ? 'low' : ''}`}
                >
                  ⏱ {formatClock(bottomTime)}
                </div>
              )}
            </div>
          </div>

          {liveBadges.length > 0 && (
            <div className="move-strip">
              {liveBadges.map((m) => (
                <div key={m.ply} className="move-pill live-pill">
                  <span className="move-num">
                    {m.color === 'w' ? `${m.moveNumber}.` : ''}
                  </span>
                  {m.rating && <MoveBadge type={m.rating} size={16} inline />}
                  <span>{m.san}</span>
                </div>
              ))}
            </div>
          )}

          <div className="bottom-dock">
            <button className="dock-btn" onClick={() => setShowSetup(true)}>
              <span>☰</span>
              <small>Yangi</small>
            </button>
            <button
              className="dock-btn"
              onClick={handleResign}
              disabled={gameResult !== null}
            >
              <span>🏳</span>
              <small>Taslim</small>
            </button>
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
                gameMode !== 'bot' ||
                game.history().length === 0 ||
                gameResult !== null ||
                isBotThinking
              }
            >
              <span>↩</span>
              <small>Undo</small>
            </button>
          </div>

          {gameResult && (
            <button
              className="btn-primary big-green"
              onClick={() => setScreen('review')}
            >
              🔍 Game Review (To‘liq tahlil)
            </button>
          )}
        </div>
      ) : (
        <GameReview
          pgn={game.pgn()}
          whiteName={
            gameMode === 'bot'
              ? playerBotColor === 'w'
                ? tgUserName
                : currentBotMeta.name
              : 'Oqlar'
          }
          blackName={
            gameMode === 'bot'
              ? playerBotColor === 'b'
                ? tgUserName
                : currentBotMeta.name
              : 'Qoralar'
          }
          onShareToChat={(data) => {
            sendGameOver({
              winner: gameResult?.title || 'Yakuni',
              ...data,
            });
            alert('Natija Telegram chatga yuborildi!');
          }}
          onRematch={() => {
            resetGame();
            if (gameMode === 'friend') sendRematch();
          }}
        />
      )}

      {showResultModal && gameResult && (
        <div className="modal-backdrop" onClick={() => setShowResultModal(false)}>
          <div className="result-modal" onClick={(e) => e.stopPropagation()}>
            <div className="result-trophy">
              {gameResult.winner === 'draw' ? '🤝' : '🏆'}
            </div>
            <h2 className="result-title">{gameResult.title}</h2>
            <p className="result-reason">{gameResult.reason}</p>

            <button
              className="btn-primary big-green"
              onClick={() => {
                setShowResultModal(false);
                setScreen('review');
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
