import { Chess, PieceSymbol, Square } from 'chess.js';

export interface EngineEval {
  cp?: number;
  mate?: number;
  uci: string;
}

export interface MoveAnalysisInput {
  fenBefore: string;
  playedUci: string;
  bestMove: EngineEval;
  secondBestMove?: EngineEval;
  evalAfterPlayed: EngineEval;
  openingLine?: string;
  plyIndex?: number;
}

export type MoveRating =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder';

export const RATING_ORDER: MoveRating[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
];

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const BOOK_LINES: string[] = [
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5',
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4',
  'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4',
  'e4 e5 f4 exf4 Nf3',
  'e4 e5 Nc3 Nf6 Bc4',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4',
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4',
  'e4 c5 c3 d5 exd5 Qxd5',
  'e4 c5 Nc3 Nc6 g3',
  'e4 e6 d4 d5 Nc3 Nf6',
  'e4 e6 d4 d5 Nd2 Nf6',
  'e4 e6 d4 d5 e5 c5 c3',
  'e4 c6 d4 d5 Nc3 dxe4 Nxe4',
  'e4 c6 d4 d5 e5 Bf5',
  'e4 d5 exd5 Qxd5 Nc3 Qa5',
  'e4 Nf6 e5 Nd5 d4 d6',
  'e4 d6 d4 Nf6 Nc3 g6',
  'e4 g6 d4 Bg7 Nc3',
  'd4 d5 c4 e6 Nc3 Nf6',
  'd4 d5 c4 c6 Nf3 Nf6',
  'd4 d5 c4 dxc4 Nf3 Nf6',
  'd4 d5 Bf4 Nf6 e3 c5',
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6',
  'd4 Nf6 c4 e6 Nc3 Bb4',
  'd4 Nf6 c4 e6 Nf3 b6',
  'd4 Nf6 Bf4 d5 e3',
  'd4 f5 g3 Nf6 Bg2',
  'c4 e5 Nc3 Nf6 g3',
  'c4 c5 Nc3 Nc6 g3',
  'Nf3 d5 g3 Nf6 Bg2',
  'Nf3 Nf6 c4 g6 Nc3 Bg7',
];

export function isBookOpening(openingLine?: string, plyIndex?: number): boolean {
  if (!openingLine || (plyIndex !== undefined && plyIndex > 7)) return false;
  const trimmed = openingLine.trim();
  if (!trimmed) return false;
  return BOOK_LINES.some(
    (line) => line === trimmed || line.startsWith(trimmed + ' ')
  );
}

export function evalToWinProbability(ev: Pick<EngineEval, 'cp' | 'mate'>): number {
  if (ev.mate !== undefined) {
    return ev.mate > 0 ? 100 : 0;
  }
  const cp = ev.cp ?? 0;
  const clampedCp = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clampedCp)) - 1);
}

export function calculateMoveAccuracy(winProbBefore: number, winProbAfter: number): number {
  const deltaP = Math.max(0, winProbBefore - winProbAfter);
  const raw = 103.1668 * Math.exp(-0.04354 * deltaP) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

function isMaterialSacrifice(fenBefore: string, playedUci: string): boolean {
  const chess = new Chess(fenBefore);
  const wasInCheck = chess.inCheck();

  const from = playedUci.slice(0, 2) as Square;
  const to = playedUci.slice(2, 4) as Square;
  const promotion = playedUci.length === 5 ? (playedUci[4] as PieceSymbol) : undefined;

  const moveResult = chess.move({ from, to, promotion });
  if (!moveResult) return false;

  const capturedValue = moveResult.captured ? PIECE_VALUES[moveResult.captured] : 0;
  const opponentCaptures = chess.moves({ verbose: true }).filter((m) => m.captured);

  for (const oppCapture of opponentCaptures) {
    const victimPiece = oppCapture.captured!;
    const victimValue = PIECE_VALUES[victimPiece];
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

export function classifyMove(input: MoveAnalysisInput): MoveRating {
  const {
    fenBefore,
    playedUci,
    bestMove,
    secondBestMove,
    evalAfterPlayed,
    openingLine,
    plyIndex,
  } = input;

  const chessBefore = new Chess(fenBefore);
  const legalMovesCount = chessBefore.moves().length;

  const winProbBest = evalToWinProbability(bestMove);
  const winProbPlayed = evalToWinProbability(evalAfterPlayed);
  const winProbSecond = secondBestMove ? evalToWinProbability(secondBestMove) : 0;

  const deltaP = Math.max(0, winProbBest - winProbPlayed);
  const isPlayedBest = playedUci === bestMove.uci || deltaP <= 2.0;

  // 1. BOOK
  if (isBookOpening(openingLine, plyIndex) && deltaP <= 5.0) {
    return 'book';
  }

  // 2. BRILLIANT (!!)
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

  // 3. GREAT (!)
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

  // 4. BEST / EXCELLENT / GOOD
  if (playedUci === bestMove.uci || deltaP <= 0.5) return 'best';
  if (deltaP <= 2) return 'excellent';
  if (deltaP <= 5) return 'good';

  // 5. MISS (✕)
  if (
    winProbBest >= 68 &&
    deltaP >= 12 &&
    winProbPlayed >= 35 &&
    (bestMove.mate !== undefined ||
      (secondBestMove !== undefined && winProbBest - winProbSecond >= 14))
  ) {
    return 'miss';
  }

  // 6. INACCURACY / MISTAKE / BLUNDER
  if (deltaP <= 10) return 'inaccuracy';
  if (deltaP <= 20) return 'mistake';
  return 'blunder';
}

export function getMoveExplanation(
  rating: MoveRating,
  san: string,
  bestSan?: string
): string {
  const bestHint = bestSan && bestSan !== san ? ` Eng kuchli yurish ${bestSan} edi.` : '';
  switch (rating) {
    case 'brilliant':
      return `${san} — dahshatli qurbonlik! Raqib himoyasini yorib o‘tuvchi ajoyib yurish.`;
    case 'great':
      return `${san} — vaziyatdagi yagona eng to‘g‘ri va kuchli qaror.`;
    case 'best':
      return `${san} — dvigatel tanlagan eng ideal yurish.`;
    case 'excellent':
      return `${san} — juda aniq va kuchli davom.`;
    case 'good':
      return `${san} — pozitsiyani barqaror ushlab turuvchi yaxshi yurish.`;
    case 'book':
      return `${san} — klassik shaxmat nazariyasiga mos debyut yurishi.`;
    case 'inaccuracy':
      return `${san} — biroz noaniq yurish.${bestHint}`;
    case 'mistake':
      return `${san} — xato yurish, raqibga ustunlik olish imkoniyati berildi.${bestHint}`;
    case 'miss':
      return `${san} — muhim taktik imkoniyat qo‘ldan boy berildi!${bestHint}`;
    case 'blunder':
      return `${san} — qo‘pol xato! Figura yoki yutuqli pozitsiya jiddiy zarar ko‘rdi.${bestHint}`;
  }
}
