export type GameVariant = 'standard' | 'chess960' | 'odds';
export type OddsPreset = 'pawn_f2' | 'knight_b1' | 'rook_a1' | 'queen_d1';

export interface VariantMeta {
  id: GameVariant;
  name: string;
  badge: string;
  desc: string;
}

export const GAME_VARIANTS: VariantMeta[] = [
  {
    id: 'standard',
    name: 'Standard',
    badge: '♟',
    desc: 'Klassik shaxmat qoidalari. Oqlar birinchi yuradi, maqsad — raqib shohini mat qilish.',
  },
  {
    id: 'chess960',
    name: 'Chess960',
    badge: '960',
    desc: 'Bobbi Fisher uslubi: har ikki o‘yinchining 1-qatoridagi figuralar tasodifiy, lekin simmetrik joylashadi.',
  },
  {
    id: 'odds',
    name: 'Balanced / Odds',
    badge: '⚖️',
    desc: 'Turli darajadagi do‘stlar teng kurashishi uchun kuchliroq o‘yinchidan bir figura olib tashlanadi.',
  },
];

export const ODDS_PRESETS: { id: OddsPreset; label: string; fen: string }[] = [
  {
    id: 'pawn_f2',
    label: '− Piyoda (f2)',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPP1PP/RNBQKBNR w KQkq - 0 1',
  },
  {
    id: 'knight_b1',
    label: '− Ot (b1)',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/R1BQKBNR w KQkq - 0 1',
  },
  {
    id: 'rook_a1',
    label: '− Ruh (a1)',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1',
  },
  {
    id: 'queen_d1',
    label: '− Farzin (d1)',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1',
  },
];

/**
 * Generates a legal Fischer Random (Chess960) starting FEN:
 * - Bishops on opposite-colored squares
 * - King strictly between the two rooks
 * - Mirrored for Black
 */
export function generateChess960Fen(): string {
  const rank: (string | null)[] = Array(8).fill(null);

  // 1. Dark-square bishop (indices 0, 2, 4, 6)
  const darkSquares = [0, 2, 4, 6];
  const b1 = darkSquares[Math.floor(Math.random() * darkSquares.length)];
  rank[b1] = 'B';

  // 2. Light-square bishop (indices 1, 3, 5, 7)
  const lightSquares = [1, 3, 5, 7];
  const b2 = lightSquares[Math.floor(Math.random() * lightSquares.length)];
  rank[b2] = 'B';

  const getEmpty = () =>
    rank.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);

  // 3. Queen
  let empty = getEmpty();
  const qIdx = empty[Math.floor(Math.random() * empty.length)];
  rank[qIdx] = 'Q';

  // 4. Two Knights
  for (let k = 0; k < 2; k++) {
    empty = getEmpty();
    const nIdx = empty[Math.floor(Math.random() * empty.length)];
    rank[nIdx] = 'N';
  }

  // 5. Remaining 3 squares: Rook, King, Rook (left to right)
  empty = getEmpty();
  rank[empty[0]] = 'R';
  rank[empty[1]] = 'K';
  rank[empty[2]] = 'R';

  const whiteBack = rank.join('');
  const blackBack = whiteBack.toLowerCase();
  const castling =
    whiteBack[0] === 'R' && whiteBack[4] === 'K' && whiteBack[7] === 'R'
      ? 'KQkq'
      : '-';

  return `${blackBack}/pppppppp/8/8/8/8/PPPPPPPP/${whiteBack} w ${castling} - 0 1`;
}

export function generateVariantStartFen(
  variant: GameVariant,
  oddsPreset: OddsPreset = 'knight_b1'
): string {
  if (variant === 'chess960') {
    return generateChess960Fen();
  }
  if (variant === 'odds') {
    const found = ODDS_PRESETS.find((o) => o.id === oddsPreset) || ODDS_PRESETS[1];
    return found.fen;
  }
  return '';
}

