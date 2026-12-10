import { Chess, PieceSymbol, Square } from 'chess.js';

export interface EngineEval {
  cp?: number;   // Centipawn (yurish qiluvchi tomon foydasiga: + yaxshi, - yomon)
  mate?: number; // Matgacha yurishlar soni (+ biz mat qilamiz, - bizga mat)
  uci: string;   // Masalan: "e2e4", "e7e8q"
}

export interface MoveAnalysisInput {
  fenBefore: string;
  playedUci: string;
  bestMove: EngineEval;
  secondBestMove?: EngineEval;
  evalAfterPlayed: EngineEval;
}

export type MoveRating =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

/**
 * Stockfish bahosini 0..100 oralig'idagi g'alaba ehtimoliga o'girish
 */
export function evalToWinProbability(ev: Pick<EngineEval, 'cp' | 'mate'>): number {
  if (ev.mate !== undefined) {
    return ev.mate > 0 ? 100 : 0;
  }
  const cp = ev.cp ?? 0;
  const clampedCp = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clampedCp)) - 1);
}

/**
 * Bitta yurishning aniqlik foizi (0..100) — Chess.com formulasi asosida
 */
export function calculateMoveAccuracy(winProbBefore: number, winProbAfter: number): number {
  const deltaP = Math.max(0, winProbBefore - winProbAfter);
  const raw = 103.1668 * Math.exp(-0.04354 * deltaP) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

/**
 * Yurish material qurbonligi (sacrifice) ekanligini aniqlash
 */
function isMaterialSacrifice(fenBefore: string, playedUci: string): boolean {
  const chess = new Chess(fenBefore);
  const wasInCheck = chess.inCheck();

  const from = playedUci.slice(0, 2) as Square;
  const to = playedUci.slice(2, 4) as Square;
  const promotion = playedUci.length === 5 ? (playedUci[4] as PieceSymbol) : undefined;

  const moveResult = chess.move({ from, to, promotion });
  if (!moveResult) return false;

  const capturedValue = moveResult.captured ? PIECE_VALUES[moveResult.captured] : 0;

  const opponentMoves = chess.moves({ verbose: true });
  const opponentCaptures = opponentMoves.filter((m) => m.captured);

  for (const oppCapture of opponentCaptures) {
    const victimPiece = oppCapture.captured!;
    const victimValue = PIECE_VALUES[victimPiece];

    // Kamida Ot/Fil (3) qurbonligi
    if (victimValue < 3) continue;

    const simChess = new Chess(chess.fen());
    simChess.move(oppCapture);

    const ourRecaptures = simChess
      .moves({ verbose: true })
      .filter((m) => m.to === oppCapture.to);

    const attackerValue = PIECE_VALUES[oppCapture.piece];
    const isHanging = ourRecaptures.length === 0;
    const losesExchange = victimValue > attackerValue;

    if (isHanging || losesExchange) {
      const ourGainFromRecapture = isHanging ? 0 : attackerValue;
      const netMaterialLoss = victimValue - capturedValue - ourGainFromRecapture;

      if (netMaterialLoss >= 2) {
        if (wasInCheck && oppCapture.to !== to) continue;
        return true;
      }
    }
  }

  return false;
}

/**
 * Asosiy tasniflash funksiyasi (Brilliant, Great, Best, ..., Blunder)
 */
export function classifyMove(input: MoveAnalysisInput): MoveRating {
  const { fenBefore, playedUci, bestMove, secondBestMove, evalAfterPlayed } = input;

  const chessBefore = new Chess(fenBefore);
  const legalMovesCount = chessBefore.moves().length;

  const winProbBest = evalToWinProbability(bestMove);
  const winProbPlayed = evalToWinProbability(evalAfterPlayed);
  const winProbSecond = secondBestMove ? evalToWinProbability(secondBestMove) : 0;

  const deltaP = Math.max(0, winProbBest - winProbPlayed);
  const isPlayedBest = playedUci === bestMove.uci || deltaP <= 2.0;

  // --- BRILLIANT (!!) ---
  if (
    isPlayedBest &&
    legalMovesCount > 1 &&
    winProbPlayed >= 45 &&
    winProbSecond <= 85 &&
    winProbBest <= 96
  ) {
    if (isMaterialSacrifice(fenBefore, playedUci)) {
      return 'brilliant';
    }
  }

  // --- GREAT (!) ---
  if (
    isPlayedBest &&
    legalMovesCount > 1 &&
    secondBestMove !== undefined &&
    winProbPlayed >= 35 &&
    winProbSecond <= 80 &&
    winProbBest - winProbSecond >= 15
  ) {
    return 'great';
  }

  // --- STANDART BAHOLAR ---
  if (playedUci === bestMove.uci || deltaP <= 0.5) return 'best';
  if (deltaP <= 2) return 'excellent';
  if (deltaP <= 5) return 'good';
  if (deltaP <= 10) return 'inaccuracy';
  if (deltaP <= 20) return 'mistake';
  return 'blunder';
}
