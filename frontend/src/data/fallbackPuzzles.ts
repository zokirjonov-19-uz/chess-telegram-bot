export interface PuzzleItem {
  id: string;
  fen: string;
  moves: string;
  rating: number;
  themes: string;
  title: string;
}

export interface EloTier {
  id: string;
  label: string;
  name: string;
  desc: string;
  minElo: number;
  maxElo: number;
  color: string;
  icon: string;
}

export interface PuzzleThemeFilter {
  id: string;
  name: string;
  icon: string;
  desc: string;
  tags: string[];
}

export const PUZZLE_THEMES: PuzzleThemeFilter[] = [
  {
    id: 'all',
    name: 'Barchasi',
    icon: '🌟',
    desc: 'Barcha turdagi aralash taktikalar',
    tags: [],
  },
  {
    id: 'mate',
    name: 'Mat',
    icon: '♚',
    desc: '1–4 yurishda mat kombinatsiyalari',
    tags: [
      'mate',
      'mateIn1',
      'mateIn2',
      'mateIn3',
      'mateIn4',
      'backRankMate',
      'smotheredMate',
      'arabianMate',
      'anastasiaMate',
      'bodenMate',
      'epauletteMate',
    ],
  },
  {
    id: 'fork',
    name: 'Vilka',
    icon: '🍴',
    desc: 'Bir yurishda ikki nishonga hujum',
    tags: ['fork'],
  },
  {
    id: 'pin',
    name: 'Bog‘lash',
    icon: '📌',
    desc: 'Shoh yoki Farzinga bog‘langan figuralar',
    tags: ['pin'],
  },
  {
    id: 'skewer',
    name: 'Shashka',
    icon: '🗡',
    desc: 'Chiziq bo‘ylab orqadagi figurani yutish',
    tags: ['skewer'],
  },
  {
    id: 'sacrifice',
    name: 'Qurbonlik',
    icon: '💎',
    desc: 'Figura qurboni evaziga hal qiluvchi hujum',
    tags: ['sacrifice'],
  },
  {
    id: 'backRank',
    name: 'Orqa qator',
    icon: '🏰',
    desc: '8- yoki 1-qatordagi zaif shohga zarba',
    tags: ['backRankMate'],
  },
  {
    id: 'discovered',
    name: 'Ochiq zarba',
    icon: '⚡',
    desc: 'Figura siljib orqadagi hujumni ochishi',
    tags: ['discoveredAttack'],
  },
  {
    id: 'endgame',
    name: 'Endshpil',
    icon: '♟',
    desc: 'O‘yin yakunidagi aniq hisob-kitob',
    tags: ['endgame'],
  },
];

export const ELO_TIERS: EloTier[] = [
  {
    id: '200',
    label: '200+',
    name: 'Boshlang‘ich',
    desc: '1 yurishda mat, himoyasiz figuralar',
    minElo: 200,
    maxElo: 599,
    color: '#83cc52',
    icon: '🌱',
  },
  {
    id: '600',
    label: '600+',
    name: 'Havaskor',
    desc: 'Vilka, shashka, 2 yurishda mat',
    minElo: 600,
    maxElo: 999,
    color: '#22c55e',
    icon: '⚡',
  },
  {
    id: '1000',
    label: '1000+',
    name: 'O‘rta daraja',
    desc: 'Opera, Boden, Anastasiya, bo‘g‘ma mat',
    minElo: 1000,
    maxElo: 1499,
    color: '#3b82f6',
    icon: '🎯',
  },
  {
    id: '1500',
    label: '1500+',
    name: 'Kuchli',
    desc: 'Legal, Filidor, 3–4 yurishli qurbonlar',
    minElo: 1500,
    maxElo: 1999,
    color: '#a855f7',
    icon: '🔥',
  },
  {
    id: '2000',
    label: '2000+',
    name: 'Master',
    desc: 'Qo‘sh shoh, Anderssen, chuqur matlar',
    minElo: 2000,
    maxElo: 3000,
    color: '#f59e0b',
    icon: '👑',
  },
];

export const FALLBACK_PUZZLES: PuzzleItem[] = [
  {
    "id": "pz_200_01",
    "fen": "6k1/p4ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1",
    "moves": "a7a6 d1d8",
    "rating": 220,
    "themes": "mateIn1 backRankMate",
    "title": "Orqa qator mati (Ruh)"
  },
  {
    "id": "pz_200_02",
    "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
    "moves": "g8f6 h5f7",
    "rating": 250,
    "themes": "mateIn1 opening",
    "title": "Bolalar mati (1 yurish)"
  },
  {
    "id": "pz_200_03",
    "fen": "6k1/5Q2/6K1/8/8/8/8/8 b - - 0 1",
    "moves": "g8h8 f7g7",
    "rating": 270,
    "themes": "mateIn1 endgame",
    "title": "Farzin va Shoh mati"
  },
  {
    "id": "pz_200_04",
    "fen": "rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2",
    "moves": "g2g4 d8h4",
    "rating": 290,
    "themes": "mateIn1 opening",
    "title": "Ahmoq mati (Qoralar)"
  },
  {
    "id": "pz_200_05",
    "fen": "7k/R7/8/8/8/8/1R6/6K1 b - - 0 1",
    "moves": "h8g8 b2b8",
    "rating": 320,
    "themes": "mateIn1 endgame",
    "title": "Zinapoya mati (2 Ruh)"
  },
  {
    "id": "pz_200_06",
    "fen": "4r1k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
    "moves": "a1a2 e8e1",
    "rating": 360,
    "themes": "mateIn1 backRankMate",
    "title": "Qoralar orqa qator mati"
  },
  {
    "id": "pz_200_07",
    "fen": "7k/p3P2p/5K2/8/8/8/8/8 b - - 0 1",
    "moves": "a7a6 e7e8q",
    "rating": 410,
    "themes": "mateIn1 promotion",
    "title": "Farzinga chiqib mat!"
  },
  {
    "id": "pz_200_08",
    "fen": "r1bqk2r/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4",
    "moves": "d8h4 f3h4",
    "rating": 460,
    "themes": "hangingPiece",
    "title": "Himoyasiz Farzinni urish"
  },
  {
    "id": "pz_200_09",
    "fen": "6k1/5ppp/4b3/8/8/5Q2/5PPP/6K1 b - - 0 1",
    "moves": "e6c4 f3a8",
    "rating": 530,
    "themes": "mateIn1 backRankMate",
    "title": "Xato yurishni mat bilan jazolash"
  },
  {
    "id": "pz_600_01",
    "fen": "7k/p1R5/5N2/8/8/8/8/6K1 b - - 0 1",
    "moves": "a7a6 c7h7",
    "rating": 620,
    "themes": "mateIn1 arabianMate",
    "title": "Arab mati (Ruh + Ot)"
  },
  {
    "id": "pz_600_02",
    "fen": "6k1/p4ppp/2q5/3N4/8/8/PPP2PPP/6K1 b - - 0 1",
    "moves": "a7a6 d5e7 g8f8 e7c6",
    "rating": 660,
    "themes": "fork",
    "title": "Qirollik ot vilkasi (Shoh + Farzin)"
  },
  {
    "id": "pz_600_03",
    "fen": "8/5pk1/8/8/8/8/3B2K1/r7 b - - 0 1",
    "moves": "g7f6 d2c3 f6g6 c3a1",
    "rating": 700,
    "themes": "skewer",
    "title": "Fil shashkasi (Ruhni yutish)"
  },
  {
    "id": "pz_600_04",
    "fen": "5rk1/p4ppp/8/8/8/8/4QPPP/4R1K1 b - - 0 1",
    "moves": "a7a6 e2e8 f8e8 e1e8",
    "rating": 740,
    "themes": "mateIn2 backRankMate sacrifice",
    "title": "2 yurishda mat (Farzin qurboni)"
  },
  {
    "id": "pz_600_05",
    "fen": "6k1/5ppp/8/5n2/8/8/2Q2PKP/8 w - - 0 1",
    "moves": "f2f3 f5e3 g2f2 e3c2",
    "rating": 790,
    "themes": "fork",
    "title": "Qoralar ot vilkasi (Farzinni yutish)"
  },
  {
    "id": "pz_600_06",
    "fen": "3k4/3q1ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1",
    "moves": "g7g6 d1d7 d8d7",
    "rating": 830,
    "themes": "pin",
    "title": "Bog‘langan Farzinni yutish"
  },
  {
    "id": "pz_600_07",
    "fen": "3rkr2/p7/8/8/2Q5/8/8/6K1 b - - 0 1",
    "moves": "a7a6 c4e6",
    "rating": 870,
    "themes": "mateIn1 epauletteMate",
    "title": "Epolet mati"
  },
  {
    "id": "pz_600_08",
    "fen": "4r1k1/5ppp/8/8/8/8/P2q1PPP/4R1K1 w - - 0 1",
    "moves": "a2a3 d2e1",
    "rating": 910,
    "themes": "mateIn1 backRankMate",
    "title": "Qoralar 1-qator mati"
  },
  {
    "id": "pz_600_09",
    "fen": "r4rk1/p4ppp/8/8/8/2B3Q1/5PPP/3R2K1 b - - 0 1",
    "moves": "a7a6 g3g7",
    "rating": 950,
    "themes": "mateIn1",
    "title": "Fil + Farzin g7 mati"
  },
  {
    "id": "pz_1000_01",
    "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 b k - 0 16",
    "moves": "a7a6 b3b8 d7b8 d1d8",
    "rating": 1080,
    "themes": "mateIn2 sacrifice operaMate",
    "title": "Opera mati (Morfining farzin qurboni!)"
  },
  {
    "id": "pz_1000_02",
    "fen": "5r1k/4Nppp/8/8/8/4R2Q/5PPP/6K1 b - - 0 1",
    "moves": "f8d8 h3h7 h8h7 e3h3",
    "rating": 1140,
    "themes": "mateIn2 sacrifice anastasiaMate",
    "title": "Anastasiya mati (Farzin qurboni!)"
  },
  {
    "id": "pz_1000_03",
    "fen": "r4r1k/6pp/7N/3Q4/8/8/5PPP/6K1 b - - 0 1",
    "moves": "a8d8 d5g8 f8g8 h6f7",
    "rating": 1200,
    "themes": "mateIn2 sacrifice smotheredMate",
    "title": "Bo‘g‘ma mat (Smothered Mate!)"
  },
  {
    "id": "pz_1000_04",
    "fen": "3r2k1/p2q1ppp/8/8/8/3B4/5PPP/3R2K1 b - - 0 1",
    "moves": "a7a6 d3h7 g8h7 d1d7",
    "rating": 1250,
    "themes": "discoveredAttack",
    "title": "Ochiq zarba (Farzinni yutish)"
  },
  {
    "id": "pz_1000_05",
    "fen": "3qr1k1/p1Q2ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1",
    "moves": "a7a6 c7d8 e8d8 d1d8",
    "rating": 1290,
    "themes": "mateIn2 backRankMate deflection",
    "title": "Himoyachini chalg‘itish (2 yurishda mat)"
  },
  {
    "id": "pz_1000_06",
    "fen": "2kr3r/pp1n1ppp/2p5/8/5B2/2Q5/PPP2PPP/2KR1B1R b - - 0 1",
    "moves": "d7f6 c3c6 b7c6 f1a6",
    "rating": 1340,
    "themes": "mateIn2 sacrifice bodenMate",
    "title": "Boden mati (2 ta Fil bilan!)"
  },
  {
    "id": "pz_1000_07",
    "fen": "8/2q1P3/5k2/8/8/8/8/6K1 b - - 0 1",
    "moves": "f6g7 e7e8n g7f7 e8c7",
    "rating": 1390,
    "themes": "underPromotion fork",
    "title": "Otga chiqib qirollik vilkasi!"
  },
  {
    "id": "pz_1000_08",
    "fen": "3r2k1/5ppp/8/8/8/8/P3qPPP/3QR1K1 w - - 0 1",
    "moves": "a2a3 e2d1 e1d1 d8d1",
    "rating": 1430,
    "themes": "mateIn2 backRankMate",
    "title": "Qoralar kombinatsiyasi (2 yurishda mat)"
  },
  {
    "id": "pz_1000_09",
    "fen": "6k1/5ppp/4r2q/8/8/8/P3nPPP/5R1K w - - 0 1",
    "moves": "a2a3 h6h2 h1h2 e6h6",
    "rating": 1470,
    "themes": "mateIn2 sacrifice anastasiaMate",
    "title": "Qoralar Anastasiya mati (2 yurish!)"
  },
  {
    "id": "pz_1500_01",
    "fen": "r2qkbnr/ppp2ppp/2np4/4N3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R b KQkq - 0 5",
    "moves": "g4d1 c4f7 e8e7 c3d5",
    "rating": 1550,
    "themes": "mateIn2 sacrifice opening",
    "title": "Legal mati (Farzinni qurbon qilish!)"
  },
  {
    "id": "pz_1500_02",
    "fen": "r4rk1/p4pp1/8/8/8/3B4/5PP1/3Q2KR b - - 0 1",
    "moves": "a7a6 h1h8 g8h8 d1h5 h8g8 h5h7",
    "rating": 1620,
    "themes": "mateIn3 sacrifice kingsideAttack",
    "title": "Ruh qurboni bilan 3 yurishda mat!"
  },
  {
    "id": "pz_1500_03",
    "fen": "r4rk1/6pp/8/3Q2N1/8/8/5PPP/6K1 b - - 0 1",
    "moves": "g8h8 g5f7 h8g8 f7h6 g8h8 d5g8 f8g8 h6f7",
    "rating": 1700,
    "themes": "mateIn4 sacrifice smotheredMate",
    "title": "Filidorning 4 yurishli bo‘g‘ma mati!"
  },
  {
    "id": "pz_1500_04",
    "fen": "r3kb1r/1pp2ppp/p3p3/1N4B1/3Q4/8/PPP2PPP/2KR4 b kq - 0 1",
    "moves": "a6b5 d4d8 a8d8 d1d8",
    "rating": 1740,
    "themes": "mateIn2 sacrifice",
    "title": "Reti motivi — Farzin qurboni!"
  },
  {
    "id": "pz_1500_05",
    "fen": "5rk1/p4ppp/1r6/8/2B5/5Q2/5PPP/4R1K1 b - - 0 1",
    "moves": "a7a6 f3f7 f8f7 e1e8",
    "rating": 1790,
    "themes": "mateIn2 sacrifice pin",
    "title": "f7 qurboni va bog‘langan ruh mati!"
  },
  {
    "id": "pz_1500_06",
    "fen": "6k1/5ppp/5r2/8/7q/6n1/P4PPP/5RK1 w - - 0 1",
    "moves": "a2a3 h4h2 g1h2 f6h6 h2g1 h6h1",
    "rating": 1830,
    "themes": "mateIn3 sacrifice kingsideAttack",
    "title": "Qoralar Farzin qurboni (3 yurishda mat!)"
  },
  {
    "id": "pz_1500_07",
    "fen": "6k1/p4Npp/3r4/3R4/2B5/7Q/5PPP/6K1 b - - 0 1",
    "moves": "a7a6 h3h7 g8h7 d5h5 h7g8 h5h8",
    "rating": 1880,
    "themes": "mateIn3 sacrifice kingsideAttack",
    "title": "Farzin qurboni + Ot-Ruh mati (3 yurish)"
  },
  {
    "id": "pz_1500_08",
    "fen": "7r/5pk1/3b4/6q1/8/8/5PP1/R4RK1 w - - 0 1",
    "moves": "a1a2 h8h1 g1h1 g5h4 h1g1 h4h2",
    "rating": 1920,
    "themes": "mateIn3 sacrifice kingsideAttack",
    "title": "Qoralar ruh qurboni (3 yurishda mat!)"
  },
  {
    "id": "pz_1500_09",
    "fen": "6k1/5ppp/8/2q5/8/8/5nPP/R4RK1 w - - 0 1",
    "moves": "a1b1 f2h3 g1h1 c5g1 f1g1 h3f2",
    "rating": 1960,
    "themes": "mateIn3 sacrifice smotheredMate",
    "title": "Qoralar 3 yurishli bo‘g‘ma mati!"
  },
  {
    "id": "pz_2000_01",
    "fen": "6k1/5ppp/8/2q5/4n3/8/6PP/R4R1K w - - 0 1",
    "moves": "a1b1 e4f2 h1g1 f2h3 g1h1 c5g1 f1g1 h3f2",
    "rating": 2060,
    "themes": "mateIn4 sacrifice smotheredMate",
    "title": "4 yurishli bo‘g‘ma mat (Master!)"
  },
  {
    "id": "pz_2000_02",
    "fen": "2r3k1/p4ppp/8/8/4N3/7Q/2B2PP1/2KR4 b - - 0 1",
    "moves": "a7a6 h3h7 g8h7 e4f6 h7h8 d1h1",
    "rating": 2110,
    "themes": "mateIn3 sacrifice doubleCheck",
    "title": "Farzin qurboni + Qo‘sh shohli mat (Master!)"
  },
  {
    "id": "pz_2000_03",
    "fen": "5rk1/p4p1p/6pQ/5P1P/8/8/1B3PP1/6KR b - - 0 1",
    "moves": "a7a6 h6h7 g8h7 h5g6 h7g8 h1h8",
    "rating": 2160,
    "themes": "mateIn3 sacrifice discoveredAttack",
    "title": "Anderssen mati (Farzin qurboni + ochiq shoh!)"
  },
  {
    "id": "pz_2000_04",
    "fen": "4r1k1/5ppp/b7/2q5/8/8/P1Q2PPP/5RK1 w - - 0 1",
    "moves": "a2a3 c5f2 f1f2 e8e1 f2f1 e1f1",
    "rating": 2210,
    "themes": "mateIn3 sacrifice backRankMate",
    "title": "Qoralar Farzin qurboni (3 yurishda mat!)"
  },
  {
    "id": "pz_2000_05",
    "fen": "5rk1/p4ppp/8/5N2/3R4/7Q/5PPP/6K1 b - - 0 1",
    "moves": "a7a6 h3h7 g8h7 d4h4 h7g8 f5e7",
    "rating": 2260,
    "themes": "mateIn3 sacrifice kingsideAttack",
    "title": "Farzin qurboni + Ot mati (3 yurish!)"
  },
  {
    "id": "pz_2000_06",
    "fen": "6k1/5ppp/7q/3r4/5n2/8/P4PPP/5RK1 w - - 0 1",
    "moves": "a2a3 h6h2 g1h2 d5h5 h2g1 f4e2",
    "rating": 2310,
    "themes": "mateIn3 sacrifice kingsideAttack",
    "title": "Qoralar Farzin qurboni + Ot mati!"
  },
  {
    "id": "pz_2000_07",
    "fen": "5rk1/p4ppp/8/8/8/B4Q2/5PPP/4R1K1 b - - 0 1",
    "moves": "a7a6 f3f7 f8f7 e1e8 f7f8 e8f8",
    "rating": 2360,
    "themes": "mateIn3 sacrifice backRankMate",
    "title": "Farzin qurboni + a3 fili bilan 3 yurishda mat!"
  },
  {
    "id": "pz_2000_08",
    "fen": "6kr/1b3pp1/8/8/5p1p/6Pq/P4P1P/5RK1 w - - 0 1",
    "moves": "a2a3 h3h2 g1h2 h4g3 h2g1 h8h1",
    "rating": 2420,
    "themes": "mateIn3 sacrifice discoveredAttack",
    "title": "Qoralar Anderssen mati (Ochiq shoh!)"
  },
  {
    "id": "pz_2000_09",
    "fen": "r4r1k/p5pp/7N/3Q4/8/8/6PP/5RK1 b - - 0 1",
    "moves": "a7a6 f1f8 a8f8 d5g8 f8g8 h6f7",
    "rating": 2480,
    "themes": "mateIn3 sacrifice smotheredMate",
    "title": "Ruh + Farzin qo‘sh qurbonli bo‘g‘ma mat!"
  }
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function matchesTheme(item: PuzzleItem, themeTags: string[]): boolean {
  if (themeTags.length === 0) return true;
  const itemTags = new Set(item.themes.split(/\s+/));
  return themeTags.some((t) => itemTags.has(t));
}

export function getFallbackPuzzles(
  minElo: number,
  maxElo: number,
  excludeIds: string[] = [],
  themeTags: string[] = []
): PuzzleItem[] {
  const excludeSet = new Set(excludeIds);
  let pool = FALLBACK_PUZZLES.filter(
    (p) =>
      p.rating >= minElo &&
      p.rating <= maxElo &&
      !excludeSet.has(p.id) &&
      matchesTheme(p, themeTags)
  );
  if (pool.length === 0 && themeTags.length > 0) {
    pool = FALLBACK_PUZZLES.filter((p) => matchesTheme(p, themeTags));
  }
  if (pool.length === 0) {
    pool = FALLBACK_PUZZLES.filter((p) => p.rating >= minElo && p.rating <= maxElo);
  }
  if (pool.length === 0) {
    pool = [...FALLBACK_PUZZLES];
  }
  return shuffle(pool);
}

export function getFallbackRushPuzzles(): PuzzleItem[] {
  const bands: [number, number][] = [
    [200, 599],
    [600, 999],
    [1000, 1499],
    [1500, 1999],
    [2000, 3000],
  ];
  const ordered: PuzzleItem[] = [];
  for (const [lo, hi] of bands) {
    const subset = shuffle(
      FALLBACK_PUZZLES.filter((p) => p.rating >= lo && p.rating <= hi)
    ).slice(0, 6);
    subset.sort((a, b) => a.rating - b.rating);
    ordered.push(...subset);
  }
  return ordered;
}

