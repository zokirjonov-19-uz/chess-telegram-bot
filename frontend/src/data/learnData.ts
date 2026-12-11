export type LessonIconKey =
  | 'move'
  | 'knight'
  | 'capture'
  | 'king-mate'
  | 'castle'
  | 'scale'
  | 'center'
  | 'shield'
  | 'fork'
  | 'pin'
  | 'bolt'
  | 'trophy';

export interface CoreLesson {
  id: string;
  number: number;
  section: number;
  sectionTitle: string;
  theme: 'teal' | 'green' | 'amber' | 'purple';
  iconKey: LessonIconKey;
  title: string;
  summary: string;
  intro: string;
  minElo: number;
  maxElo: number;
  themes: string;
  taskCount: number;
}

export interface OpeningLesson {
  id: string;
  title: string;
  subtitle: string;
  category: 'e4' | 'd4' | 'defense' | 'gambit' | 'flank';
  side: 'w' | 'b';
  previewFen: string;
  moves: string[];
  sanMoves: string[];
  intro: string;
  notes: string[];
}

export const CORE_LESSONS: CoreLesson[] = [
  {
    "id": "ls_01",
    "number": 1,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "move",
    "title": "Ruh yurishlari",
    "summary": "Ruhning vertikal va gorizontal zarbalari.",
    "intro": "Ruhning vertikal va gorizontal zarbalari. Ushbu darsda sizni 200–450 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 200,
    "maxElo": 450,
    "themes": "mateIn1,backRankMate",
    "taskCount": 10
  },
  {
    "id": "ls_02",
    "number": 2,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "move",
    "title": "Fil diogonallari",
    "summary": "Oq va qora katakli fillarning kuchi.",
    "intro": "Oq va qora katakli fillarning kuchi. Ushbu darsda sizni 200–480 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 200,
    "maxElo": 480,
    "themes": "mateIn1,hangingPiece",
    "taskCount": 10
  },
  {
    "id": "ls_03",
    "number": 3,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "king-mate",
    "title": "Farzin hukmronligi",
    "summary": "Eng kuchli figura bilan hujum qilish.",
    "intro": "Eng kuchli figura bilan hujum qilish. Ushbu darsda sizni 200–500 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 200,
    "maxElo": 500,
    "themes": "mateIn1,endgame",
    "taskCount": 10
  },
  {
    "id": "ls_04",
    "number": 4,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "knight",
    "title": "Ot sakrashlari",
    "summary": "Otning L-shaklidagi kutilmagan yurishlari.",
    "intro": "Otning L-shaklidagi kutilmagan yurishlari. Ushbu darsda sizni 250–520 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 250,
    "maxElo": 520,
    "themes": "fork,hangingPiece",
    "taskCount": 10
  },
  {
    "id": "ls_05",
    "number": 5,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "move",
    "title": "Piyodalar harakati",
    "summary": "Piyodani surish va diogonal urish.",
    "intro": "Piyodani surish va diogonal urish. Ushbu darsda sizni 250–540 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 250,
    "maxElo": 540,
    "themes": "promotion,endgame",
    "taskCount": 10
  },
  {
    "id": "ls_06",
    "number": 6,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "capture",
    "title": "Figuralarni urish I",
    "summary": "Himoyasiz qolgan figuralarni topish.",
    "intro": "Himoyasiz qolgan figuralarni topish. Ushbu darsda sizni 250–550 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 250,
    "maxElo": 550,
    "themes": "hangingPiece",
    "taskCount": 10
  },
  {
    "id": "ls_07",
    "number": 7,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "capture",
    "title": "Figuralarni urish II",
    "summary": "Uzoq masofadan aniq zarbalar.",
    "intro": "Uzoq masofadan aniq zarbalar. Ushbu darsda sizni 300–560 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 300,
    "maxElo": 560,
    "themes": "hangingPiece",
    "taskCount": 10
  },
  {
    "id": "ls_08",
    "number": 8,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "king-mate",
    "title": "Shoh berish asoslari",
    "summary": "Raqib shohiga xavfsiz shoh berish.",
    "intro": "Raqib shohiga xavfsiz shoh berish. Ushbu darsda sizni 300–580 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 300,
    "maxElo": 580,
    "themes": "mateIn1",
    "taskCount": 10
  },
  {
    "id": "ls_09",
    "number": 9,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "king-mate",
    "title": "1 yurishda mat I",
    "summary": "Orqa qatordagi oddiy matlar.",
    "intro": "Orqa qatordagi oddiy matlar. Ushbu darsda sizni 300–580 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 300,
    "maxElo": 580,
    "themes": "mateIn1,backRankMate",
    "taskCount": 10
  },
  {
    "id": "ls_10",
    "number": 10,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "king-mate",
    "title": "1 yurishda mat II",
    "summary": "Farzin va Shoh yordamida mat.",
    "intro": "Farzin va Shoh yordamida mat. Ushbu darsda sizni 350–590 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 350,
    "maxElo": 590,
    "themes": "mateIn1",
    "taskCount": 10
  },
  {
    "id": "ls_11",
    "number": 11,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "castle",
    "title": "1 yurishda mat III",
    "summary": "Ruhlar bilan zinapoya mati.",
    "intro": "Ruhlar bilan zinapoya mati. Ushbu darsda sizni 350–590 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 350,
    "maxElo": 590,
    "themes": "mateIn1,endgame",
    "taskCount": 10
  },
  {
    "id": "ls_12",
    "number": 12,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "shield",
    "title": "Bolalar mati himoyasi",
    "summary": "f7 zaif nuqtasini himoya qilish.",
    "intro": "f7 zaif nuqtasini himoya qilish. Ushbu darsda sizni 350–600 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 350,
    "maxElo": 600,
    "themes": "opening,mateIn1",
    "taskCount": 10
  },
  {
    "id": "ls_13",
    "number": 13,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "castle",
    "title": "Rokirovka va xavfsizlik",
    "summary": "Shohni burchakka yashirish.",
    "intro": "Shohni burchakka yashirish. Ushbu darsda sizni 380–600 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 380,
    "maxElo": 600,
    "themes": "opening",
    "taskCount": 10
  },
  {
    "id": "ls_14",
    "number": 14,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "trophy",
    "title": "Piyodani Farzinga chiqarish",
    "summary": "8-qatorga yetib borish.",
    "intro": "8-qatorga yetib borish. Ushbu darsda sizni 400–600 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 400,
    "maxElo": 600,
    "themes": "promotion,endgame",
    "taskCount": 10
  },
  {
    "id": "ls_15",
    "number": 15,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "shield",
    "title": "Shohdan qochish",
    "summary": "Xavf ostidagi shohni qutqarish.",
    "intro": "Xavf ostidagi shohni qutqarish. Ushbu darsda sizni 400–600 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 400,
    "maxElo": 600,
    "themes": "defensiveMove,mateIn1",
    "taskCount": 10
  },
  {
    "id": "ls_16",
    "number": 16,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "scale",
    "title": "Figuralar qiymati I",
    "summary": "Qimmatroq figurani tanlab urish.",
    "intro": "Qimmatroq figurani tanlab urish. Ushbu darsda sizni 420–620 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 420,
    "maxElo": 620,
    "themes": "hangingPiece",
    "taskCount": 10
  },
  {
    "id": "ls_17",
    "number": 17,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "scale",
    "title": "Figuralar qiymati II",
    "summary": "Foydali almashuvlarni hisoblash.",
    "intro": "Foydali almashuvlarni hisoblash. Ushbu darsda sizni 450–630 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 450,
    "maxElo": 630,
    "themes": "hangingPiece,fork",
    "taskCount": 10
  },
  {
    "id": "ls_18",
    "number": 18,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "center",
    "title": "Markazni egallash",
    "summary": "e4 va d4 kataklarining ahamiyati.",
    "intro": "e4 va d4 kataklarining ahamiyati. Ushbu darsda sizni 450–640 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 450,
    "maxElo": 640,
    "themes": "opening",
    "taskCount": 10
  },
  {
    "id": "ls_19",
    "number": 19,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "center",
    "title": "Debyutda rivojlanish",
    "summary": "Ot va Fillarni tez o‘yinga kiritish.",
    "intro": "Ot va Fillarni tez o‘yinga kiritish. Ushbu darsda sizni 480–650 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 480,
    "maxElo": 650,
    "themes": "opening",
    "taskCount": 10
  },
  {
    "id": "ls_20",
    "number": 20,
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconKey": "trophy",
    "title": "1-bo‘lim yakuniy sinovi",
    "summary": "Barcha asosiy qoidalar bo‘yicha 10 ta sinov.",
    "intro": "Barcha asosiy qoidalar bo‘yicha 10 ta sinov. Ushbu darsda sizni 400–650 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 400,
    "maxElo": 650,
    "themes": "mateIn1,hangingPiece",
    "taskCount": 10
  },
  {
    "id": "ls_21",
    "number": 21,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "castle",
    "title": "Orqa qator mati I",
    "summary": "8-qatordagi zaif shohga zarba.",
    "intro": "8-qatordagi zaif shohga zarba. Ushbu darsda sizni 600–800 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 600,
    "maxElo": 800,
    "themes": "backRankMate",
    "taskCount": 10
  },
  {
    "id": "ls_22",
    "number": 22,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "castle",
    "title": "Orqa qator mati II",
    "summary": "Ikki ruh bilan orqa qator hujumi.",
    "intro": "Ikki ruh bilan orqa qator hujumi. Ushbu darsda sizni 650–850 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 650,
    "maxElo": 850,
    "themes": "backRankMate",
    "taskCount": 10
  },
  {
    "id": "ls_23",
    "number": 23,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "fork",
    "title": "Ot vilkasi I",
    "summary": "Shoh va Ruhga bir vaqtda hujum.",
    "intro": "Shoh va Ruhga bir vaqtda hujum. Ushbu darsda sizni 650–850 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 650,
    "maxElo": 850,
    "themes": "fork",
    "taskCount": 10
  },
  {
    "id": "ls_24",
    "number": 24,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "fork",
    "title": "Ot vilkasi II",
    "summary": "Qirollik vilkasi (Shoh + Farzin).",
    "intro": "Qirollik vilkasi (Shoh + Farzin). Ushbu darsda sizni 700–900 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 700,
    "maxElo": 900,
    "themes": "fork",
    "taskCount": 10
  },
  {
    "id": "ls_25",
    "number": 25,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "fork",
    "title": "Farzin vilkasi",
    "summary": "Farzin bilan ikki nishonga zarba.",
    "intro": "Farzin bilan ikki nishonga zarba. Ushbu darsda sizni 700–900 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 700,
    "maxElo": 900,
    "themes": "fork",
    "taskCount": 10
  },
  {
    "id": "ls_26",
    "number": 26,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "fork",
    "title": "Piyoda vilkasi",
    "summary": "Oddiy piyoda bilan ikki figurani ushlash.",
    "intro": "Oddiy piyoda bilan ikki figurani ushlash. Ushbu darsda sizni 720–920 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 720,
    "maxElo": 920,
    "themes": "fork",
    "taskCount": 10
  },
  {
    "id": "ls_27",
    "number": 27,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "king-mate",
    "title": "2 yurishda mat I",
    "summary": "Majburiy shohlar bilan mat qilish.",
    "intro": "Majburiy shohlar bilan mat qilish. Ushbu darsda sizni 720–950 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 720,
    "maxElo": 950,
    "themes": "mateIn2",
    "taskCount": 10
  },
  {
    "id": "ls_28",
    "number": 28,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "king-mate",
    "title": "2 yurishda mat II",
    "summary": "Farzin + Fil batareyasi bilan mat.",
    "intro": "Farzin + Fil batareyasi bilan mat. Ushbu darsda sizni 750–980 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 750,
    "maxElo": 980,
    "themes": "mateIn2",
    "taskCount": 10
  },
  {
    "id": "ls_29",
    "number": 29,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "pin",
    "title": "Bog‘lash asoslari I",
    "summary": "Shohga bog‘langan figurani urish.",
    "intro": "Shohga bog‘langan figurani urish. Ushbu darsda sizni 750–980 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 750,
    "maxElo": 980,
    "themes": "pin",
    "taskCount": 10
  },
  {
    "id": "ls_30",
    "number": 30,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "pin",
    "title": "Bog‘lash asoslari II",
    "summary": "Farzinga bog‘langan figuralar.",
    "intro": "Farzinga bog‘langan figuralar. Ushbu darsda sizni 780–1000 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 780,
    "maxElo": 1000,
    "themes": "pin",
    "taskCount": 10
  },
  {
    "id": "ls_31",
    "number": 31,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "pin",
    "title": "Shashka asoslari",
    "summary": "Shohni qochirib orqadagi ruhni yutish.",
    "intro": "Shohni qochirib orqadagi ruhni yutish. Ushbu darsda sizni 800–1020 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 800,
    "maxElo": 1020,
    "themes": "skewer",
    "taskCount": 10
  },
  {
    "id": "ls_32",
    "number": 32,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "scale",
    "title": "Sifat yutish",
    "summary": "Fil/Ot evaziga Ruhni qo‘lga kiritish.",
    "intro": "Fil/Ot evaziga Ruhni qo‘lga kiritish. Ushbu darsda sizni 820–1040 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 820,
    "maxElo": 1040,
    "themes": "fork,skewer",
    "taskCount": 10
  },
  {
    "id": "ls_33",
    "number": 33,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "capture",
    "title": "Himoyachini yo‘qotish",
    "summary": "Muhim figurani qo‘riqlayotgan toshni urish.",
    "intro": "Muhim figurani qo‘riqlayotgan toshni urish. Ushbu darsda sizni 840–1050 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 840,
    "maxElo": 1050,
    "themes": "hangingPiece,deflection",
    "taskCount": 10
  },
  {
    "id": "ls_34",
    "number": 34,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "center",
    "title": "Debyut tuzoqlari I",
    "summary": "O‘yin boshidagi tipik xatolarni jazolash.",
    "intro": "O‘yin boshidagi tipik xatolarni jazolash. Ushbu darsda sizni 850–1060 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 850,
    "maxElo": 1060,
    "themes": "opening",
    "taskCount": 10
  },
  {
    "id": "ls_35",
    "number": 35,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "center",
    "title": "Debyut tuzoqlari II",
    "summary": "f7 va f2 kataklariga tezkor zarbalar.",
    "intro": "f7 va f2 kataklariga tezkor zarbalar. Ushbu darsda sizni 880–1080 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 880,
    "maxElo": 1080,
    "themes": "opening,kingsideAttack",
    "taskCount": 10
  },
  {
    "id": "ls_36",
    "number": 36,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "shield",
    "title": "Qarama-qarshi hujum",
    "summary": "Hujumga qarshi hujum bilan javob.",
    "intro": "Hujumga qarshi hujum bilan javob. Ushbu darsda sizni 900–1090 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 900,
    "maxElo": 1090,
    "themes": "middlegame",
    "taskCount": 10
  },
  {
    "id": "ls_37",
    "number": 37,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "castle",
    "title": "Ochiq chiziqlarni egallash",
    "summary": "Ruhlarni ochiq vertikalga chiqarish.",
    "intro": "Ruhlarni ochiq vertikalga chiqarish. Ushbu darsda sizni 920–1100 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 920,
    "maxElo": 1100,
    "themes": "middlegame,backRankMate",
    "taskCount": 10
  },
  {
    "id": "ls_38",
    "number": 38,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "castle",
    "title": "7-qator hukmronligi",
    "summary": "Ruh bilan raqib piyodalarini terish.",
    "intro": "Ruh bilan raqib piyodalarini terish. Ushbu darsda sizni 950–1100 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 950,
    "maxElo": 1100,
    "themes": "endgame,middlegame",
    "taskCount": 10
  },
  {
    "id": "ls_39",
    "number": 39,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "move",
    "title": "Oddiy endshpil I",
    "summary": "Piyodani farzinga olib chiqish.",
    "intro": "Piyodani farzinga olib chiqish. Ushbu darsda sizni 950–1100 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 950,
    "maxElo": 1100,
    "themes": "endgame,promotion",
    "taskCount": 10
  },
  {
    "id": "ls_40",
    "number": 40,
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconKey": "trophy",
    "title": "2-bo‘lim yakuniy sinovi",
    "summary": "O‘yin asoslari bo‘yicha 10 ta sinov.",
    "intro": "O‘yin asoslari bo‘yicha 10 ta sinov. Ushbu darsda sizni 800–1100 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 800,
    "maxElo": 1100,
    "themes": "mateIn2,fork,pin",
    "taskCount": 10
  },
  {
    "id": "ls_41",
    "number": 41,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "bolt",
    "title": "Ochiq hujum I",
    "summary": "Fil ortidan ruh hujumini ochish.",
    "intro": "Fil ortidan ruh hujumini ochish. Ushbu darsda sizni 1100–1300 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1100,
    "maxElo": 1300,
    "themes": "discoveredAttack",
    "taskCount": 10
  },
  {
    "id": "ls_42",
    "number": 42,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "bolt",
    "title": "Ochiq hujum II",
    "summary": "Ochiq shoh bilan Farzinni yutish.",
    "intro": "Ochiq shoh bilan Farzinni yutish. Ushbu darsda sizni 1150–1350 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1150,
    "maxElo": 1350,
    "themes": "discoveredAttack",
    "taskCount": 10
  },
  {
    "id": "ls_43",
    "number": 43,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "bolt",
    "title": "Qo‘sh shoh (Double Check)",
    "summary": "Ikki figura bilan bir vaqtda shoh.",
    "intro": "Ikki figura bilan bir vaqtda shoh. Ushbu darsda sizni 1150–1380 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1150,
    "maxElo": 1380,
    "themes": "doubleCheck,mateIn2",
    "taskCount": 10
  },
  {
    "id": "ls_44",
    "number": 44,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "capture",
    "title": "Chalg‘itish (Deflection) I",
    "summary": "Himoyachini asosiy katakdan uzish.",
    "intro": "Himoyachini asosiy katakdan uzish. Ushbu darsda sizni 1200–1400 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1200,
    "maxElo": 1400,
    "themes": "deflection",
    "taskCount": 10
  },
  {
    "id": "ls_45",
    "number": 45,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "capture",
    "title": "Chalg‘itish (Deflection) II",
    "summary": "Orqa qator himoyachisini chalg‘itish.",
    "intro": "Orqa qator himoyachisini chalg‘itish. Ushbu darsda sizni 1220–1420 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1220,
    "maxElo": 1420,
    "themes": "deflection,backRankMate",
    "taskCount": 10
  },
  {
    "id": "ls_46",
    "number": 46,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "knight",
    "title": "Bo‘g‘ma mat (Smothered)",
    "summary": "Ot bilan qamalgan shohni mat qilish.",
    "intro": "Ot bilan qamalgan shohni mat qilish. Ushbu darsda sizni 1250–1450 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1250,
    "maxElo": 1450,
    "themes": "smotheredMate",
    "taskCount": 10
  },
  {
    "id": "ls_47",
    "number": 47,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "knight",
    "title": "Arab va Anastasiya mati",
    "summary": "Ruh va Ot hamkorligidagi matlar.",
    "intro": "Ruh va Ot hamkorligidagi matlar. Ushbu darsda sizni 1250–1480 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1250,
    "maxElo": 1480,
    "themes": "arabianMate,anastasiaMate,mateIn2",
    "taskCount": 10
  },
  {
    "id": "ls_48",
    "number": 48,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "king-mate",
    "title": "Boden va Opera mati",
    "summary": "Farzin qurboni bilan klassik matlar.",
    "intro": "Farzin qurboni bilan klassik matlar. Ushbu darsda sizni 1280–1500 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1280,
    "maxElo": 1500,
    "themes": "sacrifice,mateIn2",
    "taskCount": 10
  },
  {
    "id": "ls_49",
    "number": 49,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "pin",
    "title": "Qopqondagi figura",
    "summary": "Qochish katagi qolmagan figurani ushlash.",
    "intro": "Qochish katagi qolmagan figurani ushlash. Ushbu darsda sizni 1300–1520 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1300,
    "maxElo": 1520,
    "themes": "trappedPiece",
    "taskCount": 10
  },
  {
    "id": "ls_50",
    "number": 50,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "bolt",
    "title": "Oraliq yurish (Zwischenzug)",
    "summary": "Qayta urishdan oldin kuchli shoh.",
    "intro": "Qayta urishdan oldin kuchli shoh. Ushbu darsda sizni 1320–1550 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1320,
    "maxElo": 1550,
    "themes": "middlegame",
    "taskCount": 10
  },
  {
    "id": "ls_51",
    "number": 51,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "king-mate",
    "title": "Shoh qanotiga hujum I",
    "summary": "h7 va g7 kataklarini yorib kirish.",
    "intro": "h7 va g7 kataklarini yorib kirish. Ushbu darsda sizni 1350–1580 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1350,
    "maxElo": 1580,
    "themes": "kingsideAttack",
    "taskCount": 10
  },
  {
    "id": "ls_52",
    "number": 52,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "king-mate",
    "title": "Shoh qanotiga hujum II",
    "summary": "Ruh va Farzin bilan shoh ovlash.",
    "intro": "Ruh va Farzin bilan shoh ovlash. Ushbu darsda sizni 1380–1600 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1380,
    "maxElo": 1600,
    "themes": "kingsideAttack,sacrifice",
    "taskCount": 10
  },
  {
    "id": "ls_53",
    "number": 53,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "fork",
    "title": "Murakkab vilkalar",
    "summary": "2–3 yurishli tayyorgarlik bilan vilka.",
    "intro": "2–3 yurishli tayyorgarlik bilan vilka. Ushbu darsda sizni 1400–1620 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1400,
    "maxElo": 1620,
    "themes": "fork",
    "taskCount": 10
  },
  {
    "id": "ls_54",
    "number": 54,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "pin",
    "title": "Murakkab bog‘lashlar",
    "summary": "Bog‘langan figuraga bosimni oshirish.",
    "intro": "Bog‘langan figuraga bosimni oshirish. Ushbu darsda sizni 1420–1640 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1420,
    "maxElo": 1640,
    "themes": "pin",
    "taskCount": 10
  },
  {
    "id": "ls_55",
    "number": 55,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "pin",
    "title": "Murakkab shashkalar",
    "summary": "Endshpil va o‘yin o‘rtasida shashka.",
    "intro": "Endshpil va o‘yin o‘rtasida shashka. Ushbu darsda sizni 1450–1660 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1450,
    "maxElo": 1660,
    "themes": "skewer",
    "taskCount": 10
  },
  {
    "id": "ls_56",
    "number": 56,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "knight",
    "title": "Kichik figuraga aylantirish",
    "summary": "Otga chiqib vilka yoki mat berish.",
    "intro": "Otga chiqib vilka yoki mat berish. Ushbu darsda sizni 1450–1680 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1450,
    "maxElo": 1680,
    "themes": "underPromotion,promotion",
    "taskCount": 10
  },
  {
    "id": "ls_57",
    "number": 57,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "king-mate",
    "title": "3 yurishda mat I",
    "summary": "Chuqur hisob-kitobli matlar.",
    "intro": "Chuqur hisob-kitobli matlar. Ushbu darsda sizni 1480–1700 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1480,
    "maxElo": 1700,
    "themes": "mateIn3",
    "taskCount": 10
  },
  {
    "id": "ls_58",
    "number": 58,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "king-mate",
    "title": "3 yurishda mat II",
    "summary": "Qurbonlik bilan 3 yurishda mat.",
    "intro": "Qurbonlik bilan 3 yurishda mat. Ushbu darsda sizni 1500–1700 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1500,
    "maxElo": 1700,
    "themes": "mateIn3,sacrifice",
    "taskCount": 10
  },
  {
    "id": "ls_59",
    "number": 59,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "center",
    "title": "O‘yin o‘rtasi taktikasi",
    "summary": "Murakkab pozitsiyalarda hal qiluvchi zarba.",
    "intro": "Murakkab pozitsiyalarda hal qiluvchi zarba. Ushbu darsda sizni 1500–1700 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1500,
    "maxElo": 1700,
    "themes": "middlegame",
    "taskCount": 10
  },
  {
    "id": "ls_60",
    "number": 60,
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconKey": "trophy",
    "title": "3-bo‘lim yakuniy sinovi",
    "summary": "Taktikalar bo‘yicha 10 ta master sinov.",
    "intro": "Taktikalar bo‘yicha 10 ta master sinov. Ushbu darsda sizni 1350–1700 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1350,
    "maxElo": 1700,
    "themes": "sacrifice,discoveredAttack,fork",
    "taskCount": 10
  },
  {
    "id": "ls_61",
    "number": 61,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "king-mate",
    "title": "Farzin qurbonliklari I",
    "summary": "Mat uchun Farzinni fido qilish.",
    "intro": "Mat uchun Farzinni fido qilish. Ushbu darsda sizni 1700–1950 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1700,
    "maxElo": 1950,
    "themes": "sacrifice,mateIn2",
    "taskCount": 10
  },
  {
    "id": "ls_62",
    "number": 62,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "king-mate",
    "title": "Farzin qurbonliklari II",
    "summary": "3 yurishli Farzin qurboni kombinatsiyalari.",
    "intro": "3 yurishli Farzin qurboni kombinatsiyalari. Ushbu darsda sizni 1750–2000 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1750,
    "maxElo": 2000,
    "themes": "sacrifice,mateIn3",
    "taskCount": 10
  },
  {
    "id": "ls_63",
    "number": 63,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "castle",
    "title": "Ruh qurbonliklari",
    "summary": "Sifat va Ruh qurboni bilan hujum.",
    "intro": "Sifat va Ruh qurboni bilan hujum. Ushbu darsda sizni 1750–2020 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1750,
    "maxElo": 2020,
    "themes": "sacrifice,kingsideAttack",
    "taskCount": 10
  },
  {
    "id": "ls_64",
    "number": 64,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "center",
    "title": "Sokin hal qiluvchi yurish",
    "summary": "Shoh bermasdan raqibni chorasiz qoldirish.",
    "intro": "Shoh bermasdan raqibni chorasiz qoldirish. Ushbu darsda sizni 1800–2050 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1800,
    "maxElo": 2050,
    "themes": "quietMove,middlegame",
    "taskCount": 10
  },
  {
    "id": "ls_65",
    "number": 65,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "move",
    "title": "Piyoda endshpili I",
    "summary": "Oppozitsiya va kalit kataklar.",
    "intro": "Oppozitsiya va kalit kataklar. Ushbu darsda sizni 1800–2080 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1800,
    "maxElo": 2080,
    "themes": "endgame",
    "taskCount": 10
  },
  {
    "id": "ls_66",
    "number": 66,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "move",
    "title": "Piyoda endshpili II",
    "summary": "O‘tuvchi piyoda va kvadrat qoidasi.",
    "intro": "O‘tuvchi piyoda va kvadrat qoidasi. Ushbu darsda sizni 1850–2100 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1850,
    "maxElo": 2100,
    "themes": "endgame,promotion",
    "taskCount": 10
  },
  {
    "id": "ls_67",
    "number": 67,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "castle",
    "title": "Ruh endshpili I",
    "summary": "Faol ruh va kesib qo‘yilgan shoh.",
    "intro": "Faol ruh va kesib qo‘yilgan shoh. Ushbu darsda sizni 1850–2120 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1850,
    "maxElo": 2120,
    "themes": "endgame",
    "taskCount": 10
  },
  {
    "id": "ls_68",
    "number": 68,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "castle",
    "title": "Ruh endshpili II",
    "summary": "Lyusena va Filidor g‘oyalari.",
    "intro": "Lyusena va Filidor g‘oyalari. Ushbu darsda sizni 1900–2150 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1900,
    "maxElo": 2150,
    "themes": "endgame",
    "taskCount": 10
  },
  {
    "id": "ls_69",
    "number": 69,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "knight",
    "title": "Fil va Ot endshpili",
    "summary": "Yengil figuralar kurashi.",
    "intro": "Yengil figuralar kurashi. Ushbu darsda sizni 1900–2180 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1900,
    "maxElo": 2180,
    "themes": "endgame",
    "taskCount": 10
  },
  {
    "id": "ls_70",
    "number": 70,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "king-mate",
    "title": "Farzin endshpili",
    "summary": "Abadiy shohdan qochib piyodani o‘tkazish.",
    "intro": "Abadiy shohdan qochib piyodani o‘tkazish. Ushbu darsda sizni 1950–2200 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1950,
    "maxElo": 2200,
    "themes": "endgame",
    "taskCount": 10
  },
  {
    "id": "ls_71",
    "number": 71,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "king-mate",
    "title": "4 yurishda mat",
    "summary": "Uzoq majburiy mat zanjirlari.",
    "intro": "Uzoq majburiy mat zanjirlari. Ushbu darsda sizni 1950–2250 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 1950,
    "maxElo": 2250,
    "themes": "mateIn4,mateIn3",
    "taskCount": 10
  },
  {
    "id": "ls_72",
    "number": 72,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "capture",
    "title": "Chuqur chalg‘itishlar",
    "summary": "Bir nechta himoyachini ortiqcha yuklash.",
    "intro": "Bir nechta himoyachini ortiqcha yuklash. Ushbu darsda sizni 2000–2280 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2000,
    "maxElo": 2280,
    "themes": "deflection,sacrifice",
    "taskCount": 10
  },
  {
    "id": "ls_73",
    "number": 73,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "bolt",
    "title": "Giper-taktik kombinatsiyalar",
    "summary": "2000+ ELO darajasidagi zarbalar.",
    "intro": "2000+ ELO darajasidagi zarbalar. Ushbu darsda sizni 2000–2300 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2000,
    "maxElo": 2300,
    "themes": "sacrifice,discoveredAttack",
    "taskCount": 10
  },
  {
    "id": "ls_74",
    "number": 74,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "king-mate",
    "title": "Shoh hujumi: Master I",
    "summary": "To‘liq shoh qanoti shturmi.",
    "intro": "To‘liq shoh qanoti shturmi. Ushbu darsda sizni 2050–2350 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2050,
    "maxElo": 2350,
    "themes": "kingsideAttack,sacrifice",
    "taskCount": 10
  },
  {
    "id": "ls_75",
    "number": 75,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "bolt",
    "title": "Shoh hujumi: Master II",
    "summary": "Ikkala fil bilan shoh qal’asini buzish.",
    "intro": "Ikkala fil bilan shoh qal’asini buzish. Ushbu darsda sizni 2100–2400 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2100,
    "maxElo": 2400,
    "themes": "kingsideAttack,mateIn3",
    "taskCount": 10
  },
  {
    "id": "ls_76",
    "number": 76,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "shield",
    "title": "Taktik himoya (Master)",
    "summary": "Yagona qutqaruvchi yurishni topish.",
    "intro": "Yagona qutqaruvchi yurishni topish. Ushbu darsda sizni 2100–2400 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2100,
    "maxElo": 2400,
    "themes": "defensiveMove,middlegame",
    "taskCount": 10
  },
  {
    "id": "ls_77",
    "number": 77,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "scale",
    "title": "Pozitsion qurbonlik",
    "summary": "Uzoq muddatli ustunlik uchun qurbonlik.",
    "intro": "Uzoq muddatli ustunlik uchun qurbonlik. Ushbu darsda sizni 2150–2450 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2150,
    "maxElo": 2450,
    "themes": "sacrifice,middlegame",
    "taskCount": 10
  },
  {
    "id": "ls_78",
    "number": 78,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "fork",
    "title": "Grandmaster taktikasi I",
    "summary": "2200+ ELO sara Lichess masalalari.",
    "intro": "2200+ ELO sara Lichess masalalari. Ushbu darsda sizni 2200–2500 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2200,
    "maxElo": 2500,
    "themes": "fork,pin,skewer",
    "taskCount": 10
  },
  {
    "id": "ls_79",
    "number": 79,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "bolt",
    "title": "Grandmaster taktikasi II",
    "summary": "2300+ ELO chuqur kombinatsiyalar.",
    "intro": "2300+ ELO chuqur kombinatsiyalar. Ushbu darsda sizni 2250–2600 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2250,
    "maxElo": 2600,
    "themes": "sacrifice,mateIn3",
    "taskCount": 10
  },
  {
    "id": "ls_80",
    "number": 80,
    "section": 4,
    "sectionTitle": "Kuchli daraja va Endshpil",
    "theme": "purple",
    "iconKey": "trophy",
    "title": "Akademiya Bitiruv Sinovi",
    "summary": "Eng kuchli 10 ta Master topshirig‘i!",
    "intro": "Eng kuchli 10 ta Master topshirig‘i! Ushbu darsda sizni 2000–2600 ELO darajasidagi 10 ta interaktiv topshiriq kutmoqda!",
    "minElo": 2000,
    "maxElo": 2600,
    "themes": "sacrifice,mateIn3,endgame",
    "taskCount": 10
  }
];

export const OPENINGS_52: OpeningLesson[] = [
  {
    "id": "op_01",
    "title": "Italyancha partiya",
    "subtitle": "Italian Game",
    "category": "e4",
    "side": "w",
    "previewFen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2BPP3/2P2N2/PP3PPP/RNBQK2R b KQkq - 0 5",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "f1c4",
      "f8c5",
      "c2c3",
      "g8f6",
      "d2d4"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Bc5",
      "c3",
      "Nf6",
      "d4"
    ],
    "intro": "Italyancha partiya — markazni tez egallab, zaif f7 katagiga bosim o‘tkazuvchi eng klassik debyut.",
    "notes": [
      "Markaziy e4 katagini egallab, Fil va Farzinga yo‘l oching.",
      "Ot bilan e5 piyodasiga hujum qiling va rokirovkaga tayyorlaning.",
      "Filni c4 ga chiqarib, raqibning eng zaif f7 katagini nishonga oling.",
      "c3 piyodasi bilan d4 markaziy zarbasini tayyorlang.",
      "Markazni d4 bilan yorib, kuchli piyoda markazi yarating!"
    ]
  },
  {
    "id": "op_02",
    "title": "Ikki ot himoyasi",
    "subtitle": "Two Knights Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "r1bqkb1r/ppp2ppp/2n2n2/3Pp1N1/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 5",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "f1c4",
      "g8f6",
      "f3g5",
      "d7d5",
      "e4d5"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Nf6",
      "Ng5",
      "d5",
      "exd5"
    ],
    "intro": "Ikki ot himoyasi — qoralarning faol qarshi hujum usuli. c5 o‘rniga darhol e4 piyodasiga bosim o‘tkaziladi.",
    "notes": [
      "Markazda tenglik o‘rnatish uchun e5 yuring.",
      "e5 piyodasini himoya qilib, otni rivojlantiring.",
      "f6 otini chiqarib, oqlarning e4 piyodasiga qarshi hujum boshlang.",
      "Oqlar Ng5 bilan f7 ga tahdid solganda, d5 bilan markazni yorib yo‘lni to‘sing!"
    ]
  },
  {
    "id": "op_03",
    "title": "Evans gambiti",
    "subtitle": "Evans Gambit",
    "category": "gambit",
    "side": "w",
    "previewFen": "r1bqk1nr/pppp1ppp/2n5/4p3/1bB1P3/2P2N2/P2P1PPP/RNBQK2R b KQkq - 0 5",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "f1c4",
      "f8c5",
      "b2b4",
      "c5b4",
      "c2c3"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Bc5",
      "b4",
      "Bxb4",
      "c3"
    ],
    "intro": "Evans gambiti — b4 piyodasini qurbon qilish evaziga temp yutib, markazni to‘liq egallash strategiyasi.",
    "notes": [
      "Markazni e4 bilan oching.",
      "Otni f3 ga chiqarib e5 ga bosim bering.",
      "Filni faol c4 diogonaliga joylashtiring.",
      "b4 piyodasini qurbon qilib, qora filni chalg‘iting!",
      "c3 bilan filga hujum qiling va d4 uchun tayyorlaning."
    ]
  },
  {
    "id": "op_04",
    "title": "Ispancha: Berlin himoyasi",
    "subtitle": "Ruy Lopez: Berlin Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "r1bqkb1r/pppp1ppp/2n5/1B2p3/4n3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 0 5",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "f1b5",
      "g8f6",
      "e1g1",
      "f6e4"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "Nf6",
      "O-O",
      "Nxe4"
    ],
    "intro": "Berlin himoyasi — 1.e4 ga qarshi eng mustahkam devor. Qoralar markaziy e4 piyodasini urib, tezkor endshpilga intiladi.",
    "notes": [
      "e5 bilan markazni egallang.",
      "Nc6 bilan e5 piyodasini himoyalang.",
      "Nf6 bilan oqlarning e4 piyodasiga qarshi hujum qiling.",
      "Himoyasiz qolgan e4 piyodasini dadil urib oling!"
    ]
  },
  {
    "id": "op_05",
    "title": "Ispancha: Morfi himoyasi",
    "subtitle": "Ruy Lopez: Morphy Defense",
    "category": "e4",
    "side": "w",
    "previewFen": "r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 3 5",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "f1b5",
      "a7a6",
      "b5a4",
      "g8f6",
      "e1g1"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "a6",
      "Ba4",
      "Nf6",
      "O-O"
    ],
    "intro": "Ispancha partiya (Ruy Lopez) — jahon chempionlarining sevimli debyuti. Oqlar e5 piyodasiga uzoq muddatli bosim o‘tkazadi.",
    "notes": [
      "e4 bilan o‘yinni boshlang.",
      "Nf3 bilan e5 ga hujum qiling.",
      "Bb5 bilan e5 himoyachisi — c6 otiga bosim o‘tkazing.",
      "a6 dan keyin filni a4 ga chekintirib, diogonalni saqlab qoling.",
      "Shohni qisqa rokirovka bilan xavfsiz joyga oling."
    ]
  },
  {
    "id": "op_06",
    "title": "Marshall hujumi",
    "subtitle": "Ruy Lopez: Marshall Attack",
    "category": "gambit",
    "side": "b",
    "previewFen": "r1bq1rk1/2p1bppp/p1n2n2/1p1pp3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 w - - 0 9",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "f1b5",
      "a7a6",
      "b5a4",
      "g8f6",
      "e1g1",
      "f8e7",
      "f1e1",
      "b7b5",
      "a4b3",
      "e8g8",
      "c2c3",
      "d7d5"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "a6",
      "Ba4",
      "Nf6",
      "O-O",
      "Be7",
      "Re1",
      "b5",
      "Bb3",
      "O-O",
      "c3",
      "d5"
    ],
    "intro": "Marshall hujumi — qoralar markazda d5 piyodasini qurbon qilib, oq shoh qanotiga dahshatli hujum uyushtiradi.",
    "notes": [
      "e5 bilan markazni egallang.",
      "c6 otini o‘yinga chiqaring.",
      "a6 bilan oq filni so‘roqqa tuting.",
      "f6 otini rivojlantiring.",
      "Filni e7 ga chiqarib rokirovkaga tayyorlaning.",
      "b5 bilan oq filni orqaga suring.",
      "Qisqa rokirovka qiling.",
      "d5! Piyoda qurboni bilan markazni ochib, shohga hujum boshlang!"
    ]
  },
  {
    "id": "op_07",
    "title": "Shotlandcha partiya",
    "subtitle": "Scotch Game",
    "category": "e4",
    "side": "w",
    "previewFen": "r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "d2d4",
      "e5d4",
      "f3d4"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "d4",
      "exd4",
      "Nxd4"
    ],
    "intro": "Shotlandcha partiya — oqlar 3-yurishdayoq d4 bilan markazni ochib, faol va ochiq o‘yin yaratadi.",
    "notes": [
      "e4 markaziy yurishini bajaring.",
      "Nf3 bilan e5 ga hujum qiling.",
      "d4 bilan markazni darhol yorib kiring!",
      "d4 piyodasini ot bilan qaytarib olib, markazda hukmronlik o‘rnating."
    ]
  },
  {
    "id": "op_08",
    "title": "Vena partiyasi",
    "subtitle": "Vienna Game",
    "category": "e4",
    "side": "w",
    "previewFen": "rnbqkb1r/ppp2ppp/5n2/3pP3/4P3/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 4",
    "moves": [
      "e2e4",
      "e7e5",
      "b1c3",
      "g8f6",
      "f2f4",
      "d7d5",
      "f4e5"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nc3",
      "Nf6",
      "f4",
      "d5",
      "fxe5"
    ],
    "intro": "Vena partiyasi — oqlar Nc3 orqali f4 hujumini tayyorlab, shoh qanotida keskin kurash boshlaydi.",
    "notes": [
      "e4 bilan markazni oching.",
      "Otni c3 ga chiqarib e4 ni himoyalang va f4 ni tayyorlang.",
      "f4 bilan qora markazga yon tomondan zarba bering.",
      "e5 piyodasini urib, f-chizig‘ini ruh uchun oching."
    ]
  },
  {
    "id": "op_09",
    "title": "Shoh gambiti",
    "subtitle": "King's Gambit",
    "category": "gambit",
    "side": "w",
    "previewFen": "rnbqkbnr/pppp1p1p/8/6p1/2B1Pp2/5N2/PPPP2PP/RNBQK2R b KQkq - 1 4",
    "moves": [
      "e2e4",
      "e7e5",
      "f2f4",
      "e5f4",
      "g1f3",
      "g7g5",
      "f1c4"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "f4",
      "exf4",
      "Nf3",
      "g5",
      "Bc4"
    ],
    "intro": "Shoh gambiti — romantik shaxmat ramzi. f4 qurboni evaziga markaz va f7 katagiga tezkor hujum uyushtiriladi.",
    "notes": [
      "e4 yurishini bajaring.",
      "f4! Markazni egallash uchun piyoda taklif qiling.",
      "Nf3 bilan qora farzinning h4 shohini to‘sing.",
      "Bc4 bilan f7 katagiga kuchli zarba tayyorlang."
    ]
  },
  {
    "id": "op_10",
    "title": "Petrov himoyasi",
    "subtitle": "Petrov's Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/ppp2ppp/3p4/8/4n3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 5",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "g8f6",
      "f3e5",
      "d7d6",
      "e5f3",
      "f6e4"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nf6",
      "Nxe5",
      "d6",
      "Nf3",
      "Nxe4"
    ],
    "intro": "Petrov himoyasi — simmetrik va juda ishonchli himoya. Qoralar passiv himoyalanmay, darhol qarshi hujumga o‘tadi.",
    "notes": [
      "e5 bilan markazni egallang.",
      "Nf6 bilan oqlarning e4 piyodasiga qarshi hujum qiling.",
      "Avval d6 bilan oq otni e5 dan quvib chiqaring (darhol Nxe4 xato!).",
      "Endi xavfsiz tarzda e4 piyodasini qaytarib oling."
    ]
  },
  {
    "id": "op_11",
    "title": "Filidor himoyasi",
    "subtitle": "Philidor Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/ppp2ppp/3p1n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq - 2 4",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "d7d6",
      "d2d4",
      "g8f6",
      "b1c3"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "d6",
      "d4",
      "Nf6",
      "Nc3"
    ],
    "intro": "Filidor himoyasi — e5 markaziy tayanchini d6 piyodasi bilan mustahkamlashga asoslangan klassik usul.",
    "notes": [
      "e5 bilan markazni egallang.",
      "d6 bilan e5 piyodasini mustahkamlang.",
      "Nf6 bilan oqlarning e4 piyodasiga bosim o‘tkazing."
    ]
  },
  {
    "id": "op_12",
    "title": "To‘rt ot partiyasi",
    "subtitle": "Four Knights Game",
    "category": "e4",
    "side": "w",
    "previewFen": "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 5 4",
    "moves": [
      "e2e4",
      "e7e5",
      "g1f3",
      "b8c6",
      "b1c3",
      "g8f6",
      "f1b5"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Nc3",
      "Nf6",
      "Bb5"
    ],
    "intro": "To‘rt ot partiyasi — barcha otlarni markazga chiqarib, pozitsion ustunlik uchun kurash olib boriladigan debyut.",
    "notes": [
      "e4 markaziy yurishini bajaring.",
      "Nf3 bilan e5 ga hujum qiling.",
      "Ikkinchi otni c3 ga chiqarib e4 ni mustahkamlang.",
      "Bb5 bilan c6 otiga bosim o‘tkazing."
    ]
  },
  {
    "id": "op_13",
    "title": "Daniya gambiti",
    "subtitle": "Danish Gambit",
    "category": "gambit",
    "side": "w",
    "previewFen": "rnbqkbnr/pppp1ppp/8/8/2B1P3/2p5/PP3PPP/RNBQK1NR b KQkq - 1 4",
    "moves": [
      "e2e4",
      "e7e5",
      "d2d4",
      "e5d4",
      "c2c3",
      "d4c3",
      "f1c4"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "d4",
      "exd4",
      "c3",
      "dxc3",
      "Bc4"
    ],
    "intro": "Daniya gambiti — ikki piyodani qurbon qilib, ikkala filni dahshatli diogonallarga joylashtirish usuli.",
    "notes": [
      "e4 bilan o‘yinni boshlang.",
      "d4 bilan markazni oching.",
      "c3 bilan ikkinchi piyodani qurbon qiling.",
      "Bc4 bilan f7 katagiga kuchli hujum boshlang."
    ]
  },
  {
    "id": "op_14",
    "title": "Markaziy debyut",
    "subtitle": "Center Game",
    "category": "e4",
    "side": "w",
    "previewFen": "r1bqkbnr/pppp1ppp/2n5/8/4P3/4Q3/PPP2PPP/RNB1KBNR b KQkq - 2 4",
    "moves": [
      "e2e4",
      "e7e5",
      "d2d4",
      "e5d4",
      "d1d4",
      "b8c6",
      "d4e3"
    ],
    "sanMoves": [
      "e4",
      "e5",
      "d4",
      "exd4",
      "Qxd4",
      "Nc6",
      "Qe3"
    ],
    "intro": "Markaziy debyut — d4 chizig‘ini erta ochib, farzinni xavfsiz e3 katagiga joylashtirish orqali hujum tayyorlash.",
    "notes": [
      "e4 bilan markazni egallang.",
      "d4 bilan darhol markazni yoring.",
      "Farzin bilan d4 piyodasini urib oling.",
      "Nc6 hujumidan so‘ng farzinni qulay e3 katagiga chekintiring."
    ]
  },
  {
    "id": "op_15",
    "title": "Sitsiliyacha: Naydorf varianti",
    "subtitle": "Sicilian: Najdorf",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
    "moves": [
      "e2e4",
      "c7c5",
      "g1f3",
      "d7d6",
      "d2d4",
      "c5d4",
      "f3d4",
      "g8f6",
      "b1c3",
      "a7a6"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "Nf3",
      "d6",
      "d4",
      "cxd4",
      "Nxd4",
      "Nf6",
      "Nc3",
      "a6"
    ],
    "intro": "Naydorf varianti — Kasparov va Fisherning eng kuchli quroli. a6 yurishi b5 katagini nazorat qiladi va b5 hujumini tayyorlaydi.",
    "notes": [
      "c5! Markazga assimetrik bosim o‘tkazing.",
      "d6 bilan e5 katagini nazorat qiling.",
      "cxd4 bilan markaziy piyodani almashing.",
      "Nf6 bilan e4 piyodasiga hujum qiling.",
      "a6! Naydorfning kalit yurishi — b5 katagini egallang."
    ]
  },
  {
    "id": "op_16",
    "title": "Sitsiliyacha: Ajdarho varianti",
    "subtitle": "Sicilian: Dragon",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/pp2pp1p/3p1np1/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
    "moves": [
      "e2e4",
      "c7c5",
      "g1f3",
      "d7d6",
      "d2d4",
      "c5d4",
      "f3d4",
      "g8f6",
      "b1c3",
      "g7g6"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "Nf3",
      "d6",
      "d4",
      "cxd4",
      "Nxd4",
      "Nf6",
      "Nc3",
      "g6"
    ],
    "intro": "Ajdarho varianti — qora filni g7 fianketto diogonaliga chiqarib, oqlarning farzin qanotiga zarba berish strategiyasi.",
    "notes": [
      "c5 bilan Sitsiliyacha himoyani boshlang.",
      "d6 yurishini bajaring.",
      "cxd4 bilan markazni oching.",
      "Nf6 bilan e4 ga bosim bering.",
      "g6! Filni g7 uzun diogonaliga chiqarishga tayyorlang."
    ]
  },
  {
    "id": "op_17",
    "title": "Sitsiliyacha: Sheveningen",
    "subtitle": "Sicilian: Scheveningen",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/pp3ppp/3ppn2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
    "moves": [
      "e2e4",
      "c7c5",
      "g1f3",
      "d7d6",
      "d2d4",
      "c5d4",
      "f3d4",
      "g8f6",
      "b1c3",
      "e7e6"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "Nf3",
      "d6",
      "d4",
      "cxd4",
      "Nxd4",
      "Nf6",
      "Nc3",
      "e6"
    ],
    "intro": "Sheveningen — d6 va e6 piyodalari bilan 'kichik markaz' qurib, mustahkam himoya va qarshi hujum yaratish.",
    "notes": [
      "c5 yurishini bajaring.",
      "d6 bilan markazni nazorat qiling.",
      "cxd4 bilan piyodani almashing.",
      "Nf6 bilan e4 ga hujum qiling.",
      "e6! Mustahkam d6-e6 piyoda zanjirini quring."
    ]
  },
  {
    "id": "op_18",
    "title": "Klassik Sitsiliyacha",
    "subtitle": "Sicilian: Classical",
    "category": "defense",
    "side": "b",
    "previewFen": "r1bqkb1r/pp2pppp/2np1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 3 6",
    "moves": [
      "e2e4",
      "c7c5",
      "g1f3",
      "d7d6",
      "d2d4",
      "c5d4",
      "f3d4",
      "g8f6",
      "b1c3",
      "b8c6"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "Nf3",
      "d6",
      "d4",
      "cxd4",
      "Nxd4",
      "Nf6",
      "Nc3",
      "Nc6"
    ],
    "intro": "Klassik Sitsiliyacha — qoralar avval ikkala otini tabiiy kataklarga chiqarib, markazni nazorat qiladi.",
    "notes": [
      "c5 bilan o‘yinga kiring.",
      "d6 yurishini bajaring.",
      "cxd4 bilan markaziy almashuvni bajaring.",
      "Nf6 ni chiqaring.",
      "Nc6 bilan markaziy d4 otiga bosim o‘tkazing."
    ]
  },
  {
    "id": "op_19",
    "title": "Sitsiliyacha: Sveshnikov",
    "subtitle": "Sicilian: Sveshnikov",
    "category": "defense",
    "side": "b",
    "previewFen": "r1bqkb1r/pp1p1ppp/2n2n2/4p3/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
    "moves": [
      "e2e4",
      "c7c5",
      "g1f3",
      "b8c6",
      "d2d4",
      "c5d4",
      "f3d4",
      "g8f6",
      "b1c3",
      "e7e5"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "Nf3",
      "Nc6",
      "d4",
      "cxd4",
      "Nxd4",
      "Nf6",
      "Nc3",
      "e5"
    ],
    "intro": "Sveshnikov varianti — d5 katagini zaiflashtirish evaziga oq otni markazdan haydab, kuchli faollik olish.",
    "notes": [
      "c5 bilan Sitsiliyacha himoyani tanlang.",
      "Nc6 ni rivojlantiring.",
      "cxd4 bilan piyodani urib oling.",
      "Nf6 bilan e4 ga hujum qiling.",
      "e5! Markaziy otni quvib, tashabbusni qo‘lga oling."
    ]
  },
  {
    "id": "op_20",
    "title": "Tezlashtirilgan Ajdarho",
    "subtitle": "Accelerated Dragon",
    "category": "defense",
    "side": "b",
    "previewFen": "r1bqkbnr/pp1ppp1p/2n3p1/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5",
    "moves": [
      "e2e4",
      "c7c5",
      "g1f3",
      "b8c6",
      "d2d4",
      "c5d4",
      "f3d4",
      "g7g6"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "Nf3",
      "Nc6",
      "d4",
      "cxd4",
      "Nxd4",
      "g6"
    ],
    "intro": "Tezlashtirilgan Ajdarho — d6 yurishini tejab, darhol g6 va Bg7 orqali d4 otiga bosim o‘tkazish.",
    "notes": [
      "c5 bilan boshlang.",
      "Nc6 ni o‘yinga kiriting.",
      "cxd4 bilan almashing.",
      "g6! d6 ni o‘tkazib yuborib, filni tezroq g7 ga chiqaring."
    ]
  },
  {
    "id": "op_21",
    "title": "Sitsiliyacha: Alapin varianti",
    "subtitle": "Sicilian: Alapin",
    "category": "e4",
    "side": "w",
    "previewFen": "rnbqkb1r/pp1ppppp/8/2pnP3/3P4/2P5/PP3PPP/RNBQKBNR b KQkq - 0 4",
    "moves": [
      "e2e4",
      "c7c5",
      "c2c3",
      "g8f6",
      "e4e5",
      "f6d5",
      "d2d4"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "c3",
      "Nf6",
      "e5",
      "Nd5",
      "d4"
    ],
    "intro": "Alapin varianti — Sitsiliyacha nazariyadan qochib, c3 va d4 bilan kuchli piyoda markazi qurish usuli.",
    "notes": [
      "e4 yurishini bajaring.",
      "c3! d4 markaziy yurishini tayyorlang.",
      "e5 bilan qora otni markazdan siqib chiqaring.",
      "d4 bilan to‘liq piyoda markazini egallang."
    ]
  },
  {
    "id": "op_22",
    "title": "Smit-Morra gambiti",
    "subtitle": "Smith-Morra Gambit",
    "category": "gambit",
    "side": "w",
    "previewFen": "rnbqkbnr/pp1ppppp/8/8/4P3/2N5/PP3PPP/R1BQKBNR b KQkq - 0 4",
    "moves": [
      "e2e4",
      "c7c5",
      "d2d4",
      "c5d4",
      "c2c3",
      "d4c3",
      "b1c3"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "d4",
      "cxd4",
      "c3",
      "dxc3",
      "Nxc3"
    ],
    "intro": "Smit-Morra gambiti — c3 piyodasini qurbon qilib, barcha figuralarni tezkor hujumga safarbar qilish.",
    "notes": [
      "e4 bilan markazni oching.",
      "d4 bilan Sitsiliyacha markazga zarba bering.",
      "c3! Piyodani qurbon qilib, c3 katagini ot uchun bo‘shating.",
      "Nxc3 bilan otni faol rivojlantiring."
    ]
  },
  {
    "id": "op_23",
    "title": "Yopiq Sitsiliyacha",
    "subtitle": "Closed Sicilian",
    "category": "e4",
    "side": "w",
    "previewFen": "r1bqk1nr/pp1pppbp/2n3p1/2p5/4P3/2N3P1/PPPP1PBP/R1BQK1NR w KQkq - 2 5",
    "moves": [
      "e2e4",
      "c7c5",
      "b1c3",
      "b8c6",
      "g2g3",
      "g7g6",
      "f1g2",
      "f8g7"
    ],
    "sanMoves": [
      "e4",
      "c5",
      "Nc3",
      "Nc6",
      "g3",
      "g6",
      "Bg2",
      "Bg7"
    ],
    "intro": "Yopiq Sitsiliyacha — markazni ochmasdan, filni g2 ga fianketto qilib shoh qanotida hujum tayyorlash.",
    "notes": [
      "e4 yurishini bajaring.",
      "Nc3 bilan d5 katagini nazorat qiling.",
      "g3 bilan oq fil uchun uzun diogonal oching.",
      "Bg2 bilan markaz va farzin qanotiga bosim bering."
    ]
  },
  {
    "id": "op_24",
    "title": "Fransuzcha: Vinaver varianti",
    "subtitle": "French: Winawer",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqk1nr/pp3ppp/4p3/2ppP3/1b1P4/2N5/PPP2PPP/R1BQKBNR w KQkq - 0 5",
    "moves": [
      "e2e4",
      "e7e6",
      "d2d4",
      "d7d5",
      "b1c3",
      "f8b4",
      "e4e5",
      "c7c5"
    ],
    "sanMoves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "Nc3",
      "Bb4",
      "e5",
      "c5"
    ],
    "intro": "Fransuzcha himoya (Vinaver) — fil bilan c3 otini bog‘lab, c5 bilan oqlarning d4 markaziy tayanchini buzish.",
    "notes": [
      "e6 bilan d5 yurishini tayyorlang.",
      "d5 bilan markazda qarshi zarba bering.",
      "Bb4! c3 otini bog‘lab, e4 ni himoyasiz qoldiring.",
      "c5! Oqlarning d4 markaziy bazasiga hujum qiling."
    ]
  },
  {
    "id": "op_25",
    "title": "Fransuzcha: Klassik variant",
    "subtitle": "French: Classical",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqk2r/ppp1bppp/4pn2/3p2B1/3PP3/2N5/PPP2PPP/R2QKBNR w KQkq - 4 5",
    "moves": [
      "e2e4",
      "e7e6",
      "d2d4",
      "d7d5",
      "b1c3",
      "g8f6",
      "c1g5",
      "f8e7"
    ],
    "sanMoves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "Nc3",
      "Nf6",
      "Bg5",
      "Be7"
    ],
    "intro": "Klassik Fransuzcha himoya — qoralar Nf6 va Be7 orqali mustahkam pozitsiya qurib, c5 qarshi zarbasini tayyorlaydi.",
    "notes": [
      "e6 yurishini bajaring.",
      "d5 bilan markazga chiqing.",
      "Nf6 bilan e4 piyodasiga bosim bering.",
      "Be7 bilan otni bog‘lanishdan ozod qiling va rokirovkaga tayyorlaning."
    ]
  },
  {
    "id": "op_26",
    "title": "Fransuzcha: Tarrash varianti",
    "subtitle": "French: Tarrasch",
    "category": "e4",
    "side": "w",
    "previewFen": "rnbqkb1r/pppn1ppp/4p3/3pP3/3P4/8/PPPN1PPP/R1BQKBNR w KQkq - 1 5",
    "moves": [
      "e2e4",
      "e7e6",
      "d2d4",
      "d7d5",
      "b1d2",
      "g8f6",
      "e4e5",
      "f6d7"
    ],
    "sanMoves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "Nd2",
      "Nf6",
      "e5",
      "Nfd7"
    ],
    "intro": "Tarrash varianti — oqlar Nd2 yurishi orqali Bb4 bog‘lanishiga yo‘l qo‘ymaydi va c3 bilan markazni mustahkamlaydi.",
    "notes": [
      "e4 bilan boshlang.",
      "d4 bilan to‘liq markazni egallang.",
      "Nd2! Bb4 bog‘lanishining oldini oling.",
      "e5 bilan fazoviy ustunlikni qo‘lga kiriting."
    ]
  },
  {
    "id": "op_27",
    "title": "Fransuzcha: Siljish varianti",
    "subtitle": "French: Advance",
    "category": "e4",
    "side": "w",
    "previewFen": "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P5/PP3PPP/RNBQKBNR w KQkq - 1 5",
    "moves": [
      "e2e4",
      "e7e6",
      "d2d4",
      "d7d5",
      "e4e5",
      "c7c5",
      "c2c3",
      "b8c6"
    ],
    "sanMoves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "e5",
      "c5",
      "c3",
      "Nc6"
    ],
    "intro": "Siljish varianti — oqlar e5 bilan darhol hudud egallaydi va c3 orqali d4 tayanchini himoya qiladi.",
    "notes": [
      "e4 yurishini bajaring.",
      "d4 bilan markazni egallang.",
      "e5 bilan qora f6 otining tabiiy katagini tortib oling.",
      "c3 bilan d4 piyodasini mustahkamlang."
    ]
  },
  {
    "id": "op_28",
    "title": "Karo-Kann: Klassik variant",
    "subtitle": "Caro-Kann: Classical",
    "category": "defense",
    "side": "b",
    "previewFen": "rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5",
    "moves": [
      "e2e4",
      "c7c6",
      "d2d4",
      "d7d5",
      "b1c3",
      "d5e4",
      "c3e4",
      "c8f5"
    ],
    "sanMoves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "Nc3",
      "dxe4",
      "Nxe4",
      "Bf5"
    ],
    "intro": "Karo-Kann himoyasi — c8 filini piyoda zanjiri tashqarisiga chiqarib, o‘ta mustahkam tuzilma yaratish.",
    "notes": [
      "c6 bilan d5 yurishini tayyorlang.",
      "d5 bilan markazga chiqing.",
      "dxe4 bilan markazni oching.",
      "Bf5! Oq katakli filni erkin diogonalga chiqaring."
    ]
  },
  {
    "id": "op_29",
    "title": "Karo-Kann: Siljish varianti",
    "subtitle": "Caro-Kann: Advance",
    "category": "defense",
    "side": "b",
    "previewFen": "rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 5",
    "moves": [
      "e2e4",
      "c7c6",
      "d2d4",
      "d7d5",
      "e4e5",
      "c8f5",
      "g1f3",
      "e7e6"
    ],
    "sanMoves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "e5",
      "Bf5",
      "Nf3",
      "e6"
    ],
    "intro": "Karo-Kannda siljish varianti — qoralar avval Bf5 ni tashqariga chiqarib, keyin e6 va c5 bilan markazga zarba beradi.",
    "notes": [
      "c6 bilan boshlang.",
      "d5 yurishini bajaring.",
      "Bf5 bilan filni zanjirdan tashqariga olib chiqing.",
      "e6 bilan mustahkam piyoda tuzilmasini yoping."
    ]
  },
  {
    "id": "op_30",
    "title": "Karo-Kann: Panov hujumi",
    "subtitle": "Caro-Kann: Panov Attack",
    "category": "e4",
    "side": "w",
    "previewFen": "rnbqkb1r/pp2pppp/5n2/3p4/2PP4/8/PP3PPP/RNBQKBNR w KQkq - 1 5",
    "moves": [
      "e2e4",
      "c7c6",
      "d2d4",
      "d7d5",
      "e4d5",
      "c6d5",
      "c2c4",
      "g8f6"
    ],
    "sanMoves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "exd5",
      "cxd5",
      "c4",
      "Nf6"
    ],
    "intro": "Panov hujumi — oqlar exd5 va c4 orqali d5 markaziga faol bosim o‘tkazib, ochiq figurali o‘yin yaratadi.",
    "notes": [
      "e4 bilan boshlang.",
      "d4 yurishini bajaring.",
      "exd5 bilan c6 chizig‘ini oching.",
      "c4 bilan d5 piyodasiga darhol bosim o‘tkazing."
    ]
  },
  {
    "id": "op_31",
    "title": "Skandinavcha himoya",
    "subtitle": "Scandinavian Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnb1kbnr/ppp1pppp/8/q7/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq - 0 4",
    "moves": [
      "e2e4",
      "d7d5",
      "e4d5",
      "d8d5",
      "b1c3",
      "d5a5",
      "d2d4"
    ],
    "sanMoves": [
      "e4",
      "d5",
      "exd5",
      "Qxd5",
      "Nc3",
      "Qa5",
      "d4"
    ],
    "intro": "Skandinavcha himoya — birinchi yurishdayoq markazni ochib, farzinni xavfsiz a5 katagiga joylashtirish.",
    "notes": [
      "d5! Birinchi yurishdayoq e4 ga qarshi zarba bering.",
      "Farzin bilan d5 piyodasini qaytarib oling.",
      "Nc3 hujumidan so‘ng farzinni qulay a5 katagiga oling."
    ]
  },
  {
    "id": "op_32",
    "title": "Alexin himoyasi",
    "subtitle": "Alekhine's Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/ppp1pppp/3p4/3nP3/3P4/5N2/PPP2PPP/RNBQKB1R b KQkq - 1 4",
    "moves": [
      "e2e4",
      "g8f6",
      "e4e5",
      "f6d5",
      "d2d4",
      "d7d6",
      "g1f3"
    ],
    "sanMoves": [
      "e4",
      "Nf6",
      "e5",
      "Nd5",
      "d4",
      "d6",
      "Nf3"
    ],
    "intro": "Alexin himoyasi — oq piyodalarni oldinga chorlab, keyinchalik ularni zaiflashtirib hujum qilish strategiyasi.",
    "notes": [
      "Nf6! Oqlarning e4 piyodasiga hujum qiling.",
      "Otni markaziy d5 katagiga o‘tkazing.",
      "d6 bilan oqlarning e5 piyodasini yemirishni boshlang."
    ]
  },
  {
    "id": "op_33",
    "title": "Pirs himoyasi",
    "subtitle": "Pirc Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 2 5",
    "moves": [
      "e2e4",
      "d7d6",
      "d2d4",
      "g8f6",
      "b1c3",
      "g7g6",
      "g1f3",
      "f8g7"
    ],
    "sanMoves": [
      "e4",
      "d6",
      "d4",
      "Nf6",
      "Nc3",
      "g6",
      "Nf3",
      "Bg7"
    ],
    "intro": "Pirs himoyasi — gipermodern uslub: markazni avval raqibga berib, g7 fili va c5/e5 bilan qarshi zarba berish.",
    "notes": [
      "d6 yurishini bajaring.",
      "Nf6 bilan e4 ga bosim o‘tkazing.",
      "g6 bilan fil uchun fianketto tayyorlang.",
      "Bg7 bilan markaziy d4 katagini nishonga oling."
    ]
  },
  {
    "id": "op_34",
    "title": "Zamonaviy himoya",
    "subtitle": "Modern Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 0 4",
    "moves": [
      "e2e4",
      "g7g6",
      "d2d4",
      "f8g7",
      "b1c3",
      "d7d6"
    ],
    "sanMoves": [
      "e4",
      "g6",
      "d4",
      "Bg7",
      "Nc3",
      "d6"
    ],
    "intro": "Zamonaviy himoya — qoralar Nf6 ni kechiktirib, Bg7 uzun diogonalini darhol ishga soladi.",
    "notes": [
      "g6 bilan o‘yinni boshlang.",
      "Bg7 bilan uzun diogonalni egallang.",
      "d6 bilan e5 katagini nazoratga oling."
    ]
  },
  {
    "id": "op_35",
    "title": "Rad etilgan Farzin gambiti",
    "subtitle": "Queen's Gambit Declined",
    "category": "d4",
    "side": "w",
    "previewFen": "rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR w KQkq - 4 5",
    "moves": [
      "d2d4",
      "d7d5",
      "c2c4",
      "e7e6",
      "b1c3",
      "g8f6",
      "c1g5",
      "f8e7"
    ],
    "sanMoves": [
      "d4",
      "d5",
      "c4",
      "e6",
      "Nc3",
      "Nf6",
      "Bg5",
      "Be7"
    ],
    "intro": "Rad etilgan Farzin gambiti — d4 va c4 orqali markazga bosim o‘tkazib, Bg5 bilan f6 otini bog‘lash.",
    "notes": [
      "d4 markaziy yurishini bajaring.",
      "c4 bilan qora d5 markaziga yon tomondan bosim bering.",
      "Nc3 bilan d5 ga bosimni kuchaytiring.",
      "Bg5 bilan f6 otini bog‘lab, d5 himoyasini susaytiring."
    ]
  },
  {
    "id": "op_36",
    "title": "Qabul qilingan Farzin gambiti",
    "subtitle": "Queen's Gambit Accepted",
    "category": "d4",
    "side": "w",
    "previewFen": "rnbqkb1r/ppp1pppp/5n2/8/2pP4/4PN2/PP3PPP/RNBQKB1R b KQkq - 0 4",
    "moves": [
      "d2d4",
      "d7d5",
      "c2c4",
      "d5c4",
      "g1f3",
      "g8f6",
      "e2e3"
    ],
    "sanMoves": [
      "d4",
      "d5",
      "c4",
      "dxc4",
      "Nf3",
      "Nf6",
      "e3"
    ],
    "intro": "Qabul qilingan Farzin gambiti — qoralar c4 ni urgach, oqlar e3 orqali piyodani qaytarib olib kuchli markaz quradi.",
    "notes": [
      "d4 bilan boshlang.",
      "c4 yurishini bajaring.",
      "Nf3 bilan qoralarning e5 yurishiga yo‘l qo‘ymang.",
      "e3 bilan c4 piyodasini qaytarib olishga tayyorlaning."
    ]
  },
  {
    "id": "op_37",
    "title": "Slavyancha himoya",
    "subtitle": "Slav Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/pp2pppp/2p2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq - 0 5",
    "moves": [
      "d2d4",
      "d7d5",
      "c2c4",
      "c7c6",
      "g1f3",
      "g8f6",
      "b1c3",
      "d5c4"
    ],
    "sanMoves": [
      "d4",
      "d5",
      "c4",
      "c6",
      "Nf3",
      "Nf6",
      "Nc3",
      "dxc4"
    ],
    "intro": "Slavyancha himoya — d5 piyodasini c6 bilan himoyalab, c8 filining yo‘lini yopmaslik strategiyasi.",
    "notes": [
      "d5 bilan markazni egallang.",
      "c6 bilan d5 ni mustahkamlang va c8 filini erkin qoldiring.",
      "Nf6 bilan e4 katagini nazorat qiling.",
      "Oq Nc3 dan keyin dxc4 bilan b5 yurishini tayyorlang."
    ]
  },
  {
    "id": "op_38",
    "title": "Yarim Slavyancha himoya",
    "subtitle": "Semi-Slav Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/pp3ppp/2p1pn2/3p4/2PP4/2N1PN2/PP3PPP/R1BQKB1R b KQkq - 0 5",
    "moves": [
      "d2d4",
      "d7d5",
      "c2c4",
      "c7c6",
      "g1f3",
      "g8f6",
      "b1c3",
      "e7e6",
      "e2e3"
    ],
    "sanMoves": [
      "d4",
      "d5",
      "c4",
      "c6",
      "Nf3",
      "Nf6",
      "Nc3",
      "e6",
      "e3"
    ],
    "intro": "Yarim Slavyancha — c6 va e6 uchburchagini qurib, Meran qarshi hujumini tayyorlovchi dinamik tizim.",
    "notes": [
      "d5 yurishini bajaring.",
      "c6 bilan markazni qo‘llab-quvvatlang.",
      "Nf6 ni rivojlantiring.",
      "e6 bilan mustahkam uchburchak tuzilmasini yarating."
    ]
  },
  {
    "id": "op_39",
    "title": "Shoh hind himoyasi",
    "subtitle": "King's Indian Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R w KQ - 2 6",
    "moves": [
      "d2d4",
      "g8f6",
      "c2c4",
      "g7g6",
      "b1c3",
      "f8g7",
      "e2e4",
      "d7d6",
      "g1f3",
      "e8g8"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "Nc3",
      "Bg7",
      "e4",
      "d6",
      "Nf3",
      "O-O"
    ],
    "intro": "Shoh hind himoyasi (King's Indian) — Kasparov va Fisherning eng hujumkor himoyasi. Qoralar e5 yoki c5 bilan portlovchi hujum boshlaydi.",
    "notes": [
      "Nf6 bilan oqlarning e4 yurishini to‘xtating.",
      "g6 bilan filni fianketto qilishga tayyorlang.",
      "Bg7 bilan uzun diogonalni egallang.",
      "d6 bilan e5 yurishini tayyorlang.",
      "Qisqa rokirovka qilib, e5 yoki c5 hujumiga o‘ting."
    ]
  },
  {
    "id": "op_40",
    "title": "Nimtsovich himoyasi",
    "subtitle": "Nimzo-Indian Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbq1rk1/pppp1ppp/4pn2/8/1bPP4/2N1P3/PP3PPP/R1BQKBNR w KQ - 1 5",
    "moves": [
      "d2d4",
      "g8f6",
      "c2c4",
      "e7e6",
      "b1c3",
      "f8b4",
      "e2e3",
      "e8g8"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "Nc3",
      "Bb4",
      "e3",
      "O-O"
    ],
    "intro": "Nimtsovich himoyasi — Bb4 bilan c3 otini bog‘lab, markaziy e4 katagini nazorat qilishga asoslangan elita himoya.",
    "notes": [
      "Nf6 bilan markazni nazorat qiling.",
      "e6 bilan f8 filiga yo‘l oching.",
      "Bb4! c3 otini bog‘lab, oqlarning e4 yurishini to‘sing.",
      "Shohni rokirovka bilan xavfsiz joyga oling."
    ]
  },
  {
    "id": "op_41",
    "title": "Yangi hind himoyasi",
    "subtitle": "Queen's Indian Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rn1qkb1r/p1pp1ppp/bp2pn2/8/2PP4/5NP1/PP2PP1P/RNBQKB1R w KQkq - 1 5",
    "moves": [
      "d2d4",
      "g8f6",
      "c2c4",
      "e7e6",
      "g1f3",
      "b7b6",
      "g2g3",
      "c8a6"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "Nf3",
      "b6",
      "g3",
      "Ba6"
    ],
    "intro": "Yangi hind himoyasi — oqlar Nc3 o‘rniga Nf3 o‘ynaganda, qoralar b6 va Ba6 orqali e4 hamda c4 ga bosim o‘tkazadi.",
    "notes": [
      "Nf6 yurishini bajaring.",
      "e6 bilan markazni nazorat qiling.",
      "b6 bilan oq katakli fil uchun diogonal oching.",
      "Ba6! Oqlarning zaiflashgan c4 piyodasiga hujum qiling."
    ]
  },
  {
    "id": "op_42",
    "title": "Gryunfeld himoyasi",
    "subtitle": "Grunfeld Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/ppp1pp1p/6p1/3n4/3P4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 5",
    "moves": [
      "d2d4",
      "g8f6",
      "c2c4",
      "g7g6",
      "b1c3",
      "d7d5",
      "c4d5",
      "f6d5"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "Nc3",
      "d5",
      "cxd5",
      "Nxd5"
    ],
    "intro": "Gryunfeld himoyasi — d5 zarbasi bilan oq markazini almashtirib, Bg7 va c5 orqali unga masofadan hujum qilish.",
    "notes": [
      "Nf6 yurishini bajaring.",
      "g6 bilan filni g7 ga tayyorlang.",
      "d5! Oqlarning kuchli markaziga darhol qarshi zarba bering.",
      "Nxd5 bilan markazda faol ot o‘rnating."
    ]
  },
  {
    "id": "op_43",
    "title": "Kataloncha debyut",
    "subtitle": "Catalan Opening",
    "category": "d4",
    "side": "w",
    "previewFen": "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR b KQkq - 1 4",
    "moves": [
      "d2d4",
      "g8f6",
      "c2c4",
      "e7e6",
      "g2g3",
      "d7d5",
      "f1g2"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "g3",
      "d5",
      "Bg2"
    ],
    "intro": "Kataloncha debyut — Farzin gambiti va g2 fianketto filining uyg‘unligi. Oq fil uzoq vaqt farzin qanotiga bosim beradi.",
    "notes": [
      "d4 bilan boshlang.",
      "c4 yurishini bajaring.",
      "g3 bilan oq fil uchun uzun diogonal oching.",
      "Bg2 bilan d5 va b7 kataklariga kuchli bosim o‘rnating."
    ]
  },
  {
    "id": "op_44",
    "title": "Benoni himoyasi",
    "subtitle": "Benoni Defense",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqkb1r/pp1p1ppp/5n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR b KQkq - 0 5",
    "moves": [
      "d2d4",
      "g8f6",
      "c2c4",
      "c7c5",
      "d4d5",
      "e7e6",
      "b1c3",
      "e6d5",
      "c4d5"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "c4",
      "c5",
      "d5",
      "e6",
      "Nc3",
      "exd5",
      "cxd5"
    ],
    "intro": "Benoni himoyasi — c5 va e6 orqali assimetrik piyoda tuzilmasi yaratib, farzin qanotida piyoda ko‘pchiligini ishlatish.",
    "notes": [
      "Nf6 yurishini bajaring.",
      "c5 bilan oq d4 piyodasiga qarshi chiqing.",
      "e6 bilan markaziy d5 piyodasini yemirishni boshlang.",
      "exd5 bilan e-chizig‘ini oching va g7 filini faollashtiring."
    ]
  },
  {
    "id": "op_45",
    "title": "Benko gambiti",
    "subtitle": "Benko Gambit",
    "category": "gambit",
    "side": "b",
    "previewFen": "rnbqkb1r/3ppppp/p4n2/1PpP4/8/8/PP2PPPP/RNBQKBNR w KQkq - 0 5",
    "moves": [
      "d2d4",
      "g8f6",
      "c2c4",
      "c7c5",
      "d4d5",
      "b7b5",
      "c4b5",
      "a7a6"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "c4",
      "c5",
      "d5",
      "b5",
      "cxb5",
      "a6"
    ],
    "intro": "Benko gambiti — b5 va a6 piyodalarini qurbon qilib, a- va b-ochiq chiziqlari bo‘ylab uzoq muddatli bosim o‘rnatish.",
    "notes": [
      "Nf6 yurishini bajaring.",
      "c5 bilan d4 ga hujum qiling.",
      "b5! Farzin qanotida piyoda qurbon qiling.",
      "a6 bilan a-chizig‘ini ochib, ruhlar uchun yo‘l yarating."
    ]
  },
  {
    "id": "op_46",
    "title": "Gollandcha: Leningrad",
    "subtitle": "Dutch: Leningrad",
    "category": "defense",
    "side": "b",
    "previewFen": "rnbqk2r/ppppp1bp/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQK2R w KQkq - 2 5",
    "moves": [
      "d2d4",
      "f7f5",
      "g2g3",
      "g8f6",
      "f1g2",
      "g7g6",
      "g1f3",
      "f8g7"
    ],
    "sanMoves": [
      "d4",
      "f5",
      "g3",
      "Nf6",
      "Bg2",
      "g6",
      "Nf3",
      "Bg7"
    ],
    "intro": "Gollandcha himoya (Leningrad) — f5 bilan e4 katagini nazorat qilib, shoh qanotida hujum boshlash strategiyasi.",
    "notes": [
      "f5! e4 katagini nazoratga olib, shoh qanotini faollashtiring.",
      "Nf6 ni o‘yinga chiqaring.",
      "g6 bilan filni g7 diogonaliga tayyorlang.",
      "Bg7 bilan markaz va farzin qanotiga bosim bering."
    ]
  },
  {
    "id": "op_47",
    "title": "London tizimi",
    "subtitle": "London System",
    "category": "d4",
    "side": "w",
    "previewFen": "r1bqkb1r/pp2pppp/2n2n2/2pp4/3P1B2/2P1P3/PP3PPP/RN1QKBNR w KQkq - 1 5",
    "moves": [
      "d2d4",
      "d7d5",
      "c1f4",
      "g8f6",
      "e2e3",
      "c7c5",
      "c2c3",
      "b8c6"
    ],
    "sanMoves": [
      "d4",
      "d5",
      "Bf4",
      "Nf6",
      "e3",
      "c5",
      "c3",
      "Nc6"
    ],
    "intro": "London tizimi — o‘rganishga oson va juda ishonchli piramida tuzilmasi (d4-e3-c3 + Bf4).",
    "notes": [
      "d4 bilan o‘yinni boshlang.",
      "Bf4! Qora katakli filni zanjirdan tashqariga chiqaring.",
      "e3 bilan d4 ni mustahkamlang va oq filga yo‘l oching.",
      "c3 bilan mustahkam piyoda piramidasini yakunlang."
    ]
  },
  {
    "id": "op_48",
    "title": "Trompovskiy hujumi",
    "subtitle": "Trompowsky Attack",
    "category": "d4",
    "side": "w",
    "previewFen": "rnbqkb1r/ppp1pppp/8/3p4/3PnB2/8/PPP1PPPP/RN1QKBNR w KQkq - 0 4",
    "moves": [
      "d2d4",
      "g8f6",
      "c1g5",
      "f6e4",
      "g5f4",
      "d7d5"
    ],
    "sanMoves": [
      "d4",
      "Nf6",
      "Bg5",
      "Ne4",
      "Bf4",
      "d5"
    ],
    "intro": "Trompovskiy hujumi — 2.Bg5 bilan qoralarning hind himoyasi rejalarini buzib, darhol keskin o‘yin yaratish.",
    "notes": [
      "d4 bilan boshlang.",
      "Bg5! f6 otiga darhol bosim o‘tkazing.",
      "Ne4 hujumidan keyin filni qulay f4 katagiga oling."
    ]
  },
  {
    "id": "op_49",
    "title": "Inglizcha: Simmetrik",
    "subtitle": "English: Symmetrical",
    "category": "flank",
    "side": "w",
    "previewFen": "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR w KQkq - 2 5",
    "moves": [
      "c2c4",
      "c7c5",
      "b1c3",
      "b8c6",
      "g2g3",
      "g7g6",
      "f1g2",
      "f8g7"
    ],
    "sanMoves": [
      "c4",
      "c5",
      "Nc3",
      "Nc6",
      "g3",
      "g6",
      "Bg2",
      "Bg7"
    ],
    "intro": "Inglizcha debyut (1.c4) — markaziy d5 katagini yon tomondan nazorat qilib, uzoq strategik manevrlar olib borish.",
    "notes": [
      "c4 bilan d5 katagini nazoratga oling.",
      "Nc3 bilan d5 va e4 kataklarini kuchaytiring.",
      "g3 bilan g2 uzun diogonalini oching.",
      "Bg2 bilan markaz ustidan nazorat o‘rnating."
    ]
  },
  {
    "id": "op_50",
    "title": "Inglizcha: Teskari Sitsiliyacha",
    "subtitle": "English: Reversed Sicilian",
    "category": "flank",
    "side": "w",
    "previewFen": "rnbqkb1r/ppp2ppp/8/3np3/8/2N3P1/PP1PPP1P/R1BQKBNR w KQkq - 0 5",
    "moves": [
      "c2c4",
      "e7e5",
      "b1c3",
      "g8f6",
      "g2g3",
      "d7d5",
      "c4d5",
      "f6d5"
    ],
    "sanMoves": [
      "c4",
      "e5",
      "Nc3",
      "Nf6",
      "g3",
      "d5",
      "cxd5",
      "Nxd5"
    ],
    "intro": "Teskari Sitsiliyacha — oqlar Sitsiliyacha himoyani bitta ortiqcha temp bilan o‘ynab, markazda ustunlikka erishadi.",
    "notes": [
      "c4 bilan o‘yinga kiring.",
      "Nc3 ni rivojlantiring.",
      "g3 bilan g2 filini tayyorlang.",
      "cxd5 bilan c-chizig‘ini ochib, markazni nazorat qiling."
    ]
  },
  {
    "id": "op_51",
    "title": "Reti debyuti",
    "subtitle": "Reti Opening",
    "category": "flank",
    "side": "w",
    "previewFen": "rnbqkbnr/pp2pppp/8/2p5/1PPp4/5N2/P2PPPPP/RNBQKB1R w KQkq - 0 4",
    "moves": [
      "g1f3",
      "d7d5",
      "c2c4",
      "d5d4",
      "b2b4",
      "c7c5"
    ],
    "sanMoves": [
      "Nf3",
      "d5",
      "c4",
      "d4",
      "b4",
      "c5"
    ],
    "intro": "Reti debyuti — gipermodern uslub: ot va c4/b4 piyodalari orqali qora markazni yon tomondan yemirish.",
    "notes": [
      "Nf3 bilan e5 va d4 kataklarini nazorat qiling.",
      "c4 bilan d5 piyodasiga bosim o‘tkazing.",
      "b4 bilan farzin qanotida hudud egallang."
    ]
  },
  {
    "id": "op_52",
    "title": "Shoh hind hujumi",
    "subtitle": "King's Indian Attack",
    "category": "flank",
    "side": "w",
    "previewFen": "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQ1RK1 b kq - 1 4",
    "moves": [
      "g1f3",
      "d7d5",
      "g2g3",
      "g8f6",
      "f1g2",
      "c7c6",
      "e1g1"
    ],
    "sanMoves": [
      "Nf3",
      "d5",
      "g3",
      "Nf6",
      "Bg2",
      "c6",
      "O-O"
    ],
    "intro": "Shoh hind hujumi (KIA) — universal tizim. Oqlar g2 fili, rokirovka va e4 zarbasi orqali shoh qanotida hujum quradi.",
    "notes": [
      "Nf3 yurishini bajaring.",
      "g3 bilan fil uchun diogonal oching.",
      "Bg2 ni joylashtiring.",
      "Qisqa rokirovka qilib, d3 va e4 hujumini tayyorlang."
    ]
  }
];

