export type LessonIconType =
  | 'rook'
  | 'knight'
  | 'capture'
  | 'crown'
  | 'castle'
  | 'scale'
  | 'target'
  | 'shield'
  | 'fork'
  | 'pin'
  | 'bolt'
  | 'trophy';

export interface LessonChallenge {
  fen: string;
  coach: string;
  wrongHint: string;
  moveUci: string;
  showArrow?: boolean;
}

export interface CoreLesson {
  id: string;
  section: number;
  sectionTitle: string;
  theme: 'teal' | 'green' | 'amber' | 'purple';
  iconType: LessonIconType;
  title: string;
  summary: string;
  intro: string;
  challenges: LessonChallenge[];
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
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconType": "rook",
    "title": "Ruh, Fil va Farzin",
    "summary": "Uzoq masofaga yuruvchi figuralarning harakatlanish va zarba qoidalari.",
    "intro": "Ruh to‘g‘ri chiziqlar, Fil diogonallar, Farzin esa har ikkala yo‘nalishda yuradi. 6 ta ketma-ket topshiriqni bajaring!",
    "challenges": [
      {
        "fen": "7k/8/8/8/2R2n2/8/8/K7 w - - 0 1",
        "coach": "Ruh gorizontal va vertikal bo‘ylab istalgancha katak yuradi. c4 ruhini o‘ngga surib, f4 dagi qora otni urib oling!",
        "wrongHint": "c4 ruhini gorizontal bo‘ylab f4 katagiga yuring.",
        "moveUci": "c4f4",
        "showArrow": true
      },
      {
        "fen": "7k/3n4/8/8/3R4/8/8/K7 w - - 0 1",
        "coach": "Endi Ruh bilan vertikal bo‘ylab yuqoriga yuring va d7 dagi otni urib oling.",
        "wrongHint": "d4 ruhini to‘g‘ri yuqoriga d7 katagiga olib chiqing.",
        "moveUci": "d4d7",
        "showArrow": true
      },
      {
        "fen": "7k/8/6r1/8/4B3/8/8/K7 w - - 0 1",
        "coach": "Fil faqat o‘z rangidagi diogonallar bo‘ylab yuradi. e4 fili bilan g6 dagi ruhni urib oling.",
        "wrongHint": "e4 dan g6 ga diogonal bo‘ylab yuring.",
        "moveUci": "e4g6",
        "showArrow": false
      },
      {
        "fen": "k7/6r1/8/8/3B4/8/8/7K w - - 0 1",
        "coach": "Fil butun taxta bo‘ylab uzoq masofadan zarba bera oladi. Qora ruhni urib oling!",
        "wrongHint": "d4 fili bilan g7 katagidagi ruhni uring.",
        "moveUci": "d4g7",
        "showArrow": false
      },
      {
        "fen": "7k/6b1/8/8/3Q4/8/8/K7 w - - 0 1",
        "coach": "Farzin eng kuchli figura — ham Ruh, ham Fil kabi yuradi. g7 dagi qora filni urib oling!",
        "wrongHint": "d4 farzini bilan diogonal bo‘ylab g7 dagi filni uring.",
        "moveUci": "d4g7",
        "showArrow": false
      },
      {
        "fen": "6k1/5ppp/8/8/8/1r6/5PPP/1Q4K1 w - - 0 1",
        "coach": "Haqiqiy o‘yin pozitsiyasi: himoyasiz qolgan qora ruhni Farzin bilan urib oling!",
        "wrongHint": "b1 farzini bilan b3 dagi qora ruhni uring.",
        "moveUci": "b1b3",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_02",
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconType": "knight",
    "title": "Ot va Piyoda",
    "summary": "Otning 'L' shaklidagi sakrashi va piyodaning to‘g‘ri urish qoidasi.",
    "intro": "Ot boshqa figuralar ustidan sakrab o‘ta oladigan yagona figura. Piyoda esa to‘g‘riga yurib, diogonal bo‘ylab uradi.",
    "challenges": [
      {
        "fen": "7k/8/8/4r3/8/3N4/8/K7 w - - 0 1",
        "coach": "Ot 'L' harfi shaklida sakraydi. d3 oti bilan e5 dagi qora ruhni urib oling!",
        "wrongHint": "d3 otini e5 katagiga sakrating.",
        "moveUci": "d3e5",
        "showArrow": true
      },
      {
        "fen": "7k/8/3b4/8/4N3/8/8/K7 w - - 0 1",
        "coach": "Ajoyib! Endi e4 oti bilan d6 dagi qora filni urib oling.",
        "wrongHint": "e4 otini d6 ga sakratib filni uring.",
        "moveUci": "e4d6",
        "showArrow": false
      },
      {
        "fen": "7k/8/8/2q5/2PPP3/3N4/8/K7 w - - 0 1",
        "coach": "Ot boshqa figuralar ustidan sakrab o‘ta oladi! Piyodalar ustidan sakrab, c5 dagi qora farzinni urib oling!",
        "wrongHint": "d3 oti bilan c5 dagi qora farzinni urib oling.",
        "moveUci": "d3c5",
        "showArrow": false
      },
      {
        "fen": "7k/8/8/3n4/4P3/8/8/K7 w - - 0 1",
        "coach": "Piyoda to‘g‘riga yuradi, lekin 1 katak diogonal bo‘ylab uradi. e4 piyodasi bilan d5 dagi otni urib oling!",
        "wrongHint": "e4 piyodasini d5 katagiga yuring.",
        "moveUci": "e4d5",
        "showArrow": true
      },
      {
        "fen": "7k/8/5b2/4P3/8/8/8/K7 w - - 0 1",
        "coach": "Endi e5 piyodasi bilan qora filni urib oling.",
        "wrongHint": "e5 piyodasi bilan f6 dagi filni uring.",
        "moveUci": "e5f6",
        "showArrow": false
      },
      {
        "fen": "r1bqkbnr/ppp2ppp/2n5/3pp3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3",
        "coach": "O‘yin boshida markazda 2 ta qora piyoda turibdi. Himoyasiz e5 piyodasini Ot bilan urib oling!",
        "wrongHint": "f3 oti bilan e5 piyodasini urib oling.",
        "moveUci": "f3e5",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_03",
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconType": "capture",
    "title": "Figuralarni urish",
    "summary": "8 ta bosqichli mashq: oddiydan haqiqiy o‘yinlargacha!",
    "intro": "Raqibning himoyasiz figuralarini qanday ko‘rish va to‘g‘ri urishni 8 ta tobora qiyinlashib boruvchi topshiriqda mashq qiling.",
    "challenges": [
      {
        "fen": "7k/8/8/8/2R2n2/8/8/K7 w - - 0 1",
        "coach": "Ruhingiz bilan qora otni bemalol urib oling!",
        "wrongHint": "c4 ruhini f4 dagi qora ot ustiga olib boring.",
        "moveUci": "c4f4",
        "showArrow": true
      },
      {
        "fen": "7k/8/4n3/8/8/4R3/8/K7 w - - 0 1",
        "coach": "Endi vertikal bo‘ylab qora otni urib oling.",
        "wrongHint": "e3 ruhini e6 dagi otga yuring.",
        "moveUci": "e3e6",
        "showArrow": true
      },
      {
        "fen": "7k/6r1/8/8/3B4/8/3n4/K7 w - - 0 1",
        "coach": "Qaysi qora figurani Fil bilan ura olasiz?",
        "wrongHint": "Fil faqat diogonal bo‘ylab yuradi — g7 dagi ruhni uring!",
        "moveUci": "d4g7",
        "showArrow": false
      },
      {
        "fen": "7k/8/8/5r2/3N4/8/3b4/K7 w - - 0 1",
        "coach": "Ot 'L' shaklida yuradi. Qaysi figurani urish mumkin?",
        "wrongHint": "d4 oti bilan f5 dagi qora ruhni urib oling.",
        "moveUci": "d4f5",
        "showArrow": false
      },
      {
        "fen": "k7/8/8/8/3Q3n/8/4r3/7K w - - 0 1",
        "coach": "Farzin eng kuchli figura! Qaysi qora figurani bir yurishda ura olasiz?",
        "wrongHint": "d4 farzini bilan gorizontal bo‘ylab h4 dagi otni uring!",
        "moveUci": "d4h4",
        "showArrow": false
      },
      {
        "fen": "r3k2r/ppp2ppp/2n5/3q4/8/8/PPP2PPP/R2R2K1 w kq - 0 1",
        "coach": "Haqiqiy o‘yin! Ruhingiz juda qimmat figurani ura oladi.",
        "wrongHint": "d1 ruhingiz bilan d5 dagi qora Farzinni urib oling!",
        "moveUci": "d1d5",
        "showArrow": false
      },
      {
        "fen": "r2q1rk1/p3bppp/8/8/2PP4/8/PP3PBP/R2Q1RK1 w - - 0 1",
        "coach": "Fillar taxtaning bir burchagidan ikkinchi burchagigacha zarba beradi! Diqqat bilan qarang.",
        "wrongHint": "g2 fili bilan uzoq a8 burchagidagi qora ruhni urib oling!",
        "moveUci": "g2a8",
        "showArrow": false
      },
      {
        "fen": "r2qk2r/ppp2ppp/2n2n2/4p3/4P1b1/5Q2/PPPP1PPP/RNB1K2R w KQkq - 0 6",
        "coach": "Oxirgi sinov! g4 dagi qora fil himoyasiz qolgan — uni Farzin bilan urib oling!",
        "wrongHint": "f3 farzini bilan g4 dagi qora filni urib oling.",
        "moveUci": "f3g4",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_04",
    "section": 1,
    "sectionTitle": "O‘yinni o‘rganish",
    "theme": "teal",
    "iconType": "crown",
    "title": "Shoh, Himoya va Mat",
    "summary": "Shoh berish, xavfdan qutulish va 1 yurishda mat qilish.",
    "intro": "Shohga hujum qilinsa 3 yo‘l bor: qochish, to‘sish yoki hujumchini urish. Hech biri imkonsiz bo‘lsa — bu Mat!",
    "challenges": [
      {
        "fen": "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
        "coach": "Qora shoh o‘z piyodalari ortida qamalgan. d1 ruhini 8-qatorga olib chiqib mat qiling!",
        "wrongHint": "d1 ruhini d8 katagiga yuring.",
        "moveUci": "d1d8",
        "showArrow": true
      },
      {
        "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
        "coach": "Shohingiz farzinni himoya qilib turibdi. Farzinni g7 ga qo‘yib mat bering!",
        "wrongHint": "f7 farzinini g7 katagiga yuring.",
        "moveUci": "f7g7",
        "showArrow": true
      },
      {
        "fen": "4r1k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
        "coach": "Qora ruh e8 da himoyasiz turibdi — uni urib, bir vaqtda mat qiling!",
        "wrongHint": "e1 ruhi bilan e8 dagi qora ruhni urib mat qiling.",
        "moveUci": "e1e8",
        "showArrow": false
      },
      {
        "fen": "6k1/5ppp/8/8/8/4r3/5PPP/4R1K1 w - - 0 1",
        "coach": "Diqqat! Qora ruh e3 dan e1 ga tushib mat qilmoqchi. Uni oldinroq urib oling!",
        "wrongHint": "e1 ruhi bilan e3 dagi qora ruhni urib oling.",
        "moveUci": "e1e3",
        "showArrow": false
      },
      {
        "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 3 3",
        "coach": "Mashhur Bolalar mati! c4 fili himoyasi ostida Farzin bilan f7 piyodasini urib mat qiling.",
        "wrongHint": "h5 farzini bilan f7 piyodasini urib mat qiling.",
        "moveUci": "h5f7",
        "showArrow": false
      },
      {
        "fen": "7k/R7/8/8/8/8/1R6/6K1 w - - 0 1",
        "coach": "Ikki Ruh bilan zinapoya mati! a7 ruhi 7-qatorni yopib turibdi — 8-qatorda mat bering.",
        "wrongHint": "b2 ruhini b8 katagiga olib chiqing.",
        "moveUci": "b2b8",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_05",
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconType": "castle",
    "title": "Maxsus qoidalar",
    "summary": "Rokirovka, piyodani aylantirish va yo‘l-yo‘lakay urish (En Passant).",
    "intro": "Shaxmatda o‘yinni butunlay o‘zgartirib yuboradigan 3 ta maxsus qoida bor: Rokirovka, Piyodani aylantirish va En Passant.",
    "challenges": [
      {
        "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        "coach": "Qisqa rokirovka: Shohni g1 katagiga o‘tkazing — Ruh avtomatik f1 ga o‘tadi!",
        "wrongHint": "e1 shohini ikki katak o‘ngga — g1 ga yuring.",
        "moveUci": "e1g1",
        "showArrow": true
      },
      {
        "fen": "r3k2r/pppq1ppp/2npbn2/4p3/4P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 6 8",
        "coach": "Uzun rokirovka: Shohni farzin qanotiga (c1 katagiga) yashiring!",
        "wrongHint": "e1 shohini ikki katak chapga — c1 ga yuring.",
        "moveUci": "e1c1",
        "showArrow": false
      },
      {
        "fen": "7k/4P2p/5K2/8/8/8/8/8 w - - 0 1",
        "coach": "Piyodani aylantirish: e7 piyodasini e8 ga surib Farzinga aylantiring va darhol mat qiling!",
        "wrongHint": "e7 piyodasini e8 katagiga suring.",
        "moveUci": "e7e8q",
        "showArrow": true
      },
      {
        "fen": "8/2q1P1k1/8/8/8/8/8/6K1 w - - 0 1",
        "coach": "Kichik figuraga aylantirish! e7 piyodasini e8 ga surib Ot chiqaring — ham Shohga, ham Farzinga vilka!",
        "wrongHint": "e7 piyodasini e8 katagiga suring (Otga aylanadi).",
        "moveUci": "e7e8n",
        "showArrow": false
      },
      {
        "fen": "6k1/8/8/3pP3/8/8/8/6K1 w - d6 0 1",
        "coach": "En Passant: Qora piyoda hozirgina d7 dan d5 ga 2 katak sakradi. Uni d6 ga o‘tib yo‘l-yo‘lakay urib oling!",
        "wrongHint": "e5 piyodasini bo‘sh d6 katagiga yuring.",
        "moveUci": "e5d6",
        "showArrow": true
      },
      {
        "fen": "6k1/8/8/5Pp1/8/8/8/6K1 w - g6 0 1",
        "coach": "Yana bir En Passant! g5 ga sakragan qora piyodani yo‘l-yo‘lakay urib oling.",
        "wrongHint": "f5 piyodasini g6 katagiga yuring.",
        "moveUci": "f5g6",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_06",
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconType": "scale",
    "title": "Figuralar qiymati va almashuv",
    "summary": "Piyoda=1, Ot/Fil=3, Ruh=5, Farzin=9. Har doim foydali almashuvni tanlang!",
    "intro": "Har bir urishdan oldin ochkolarni hisoblang: qimmatroq figurani arzonroq figura bilan urish 'sifat yutish' deyiladi.",
    "challenges": [
      {
        "fen": "6k1/5ppp/2r5/8/4B3/8/5PPP/6K1 w - - 0 1",
        "coach": "c6 dagi qora Ruh (5 ochko) himoyasiz. Uni Fil bilan urib, sof +5 ochko yuting!",
        "wrongHint": "e4 fili bilan c6 dagi ruhni urib oling.",
        "moveUci": "e4c6",
        "showArrow": true
      },
      {
        "fen": "6k1/5ppp/4r3/8/3N4/2p5/5PPP/6K1 w - - 0 1",
        "coach": "e6 dagi qora Ruh (5 ochko) himoyasiz qolgan! Ot bilan uni urib oling.",
        "wrongHint": "d4 oti bilan e6 dagi qora Ruhni urib oling.",
        "moveUci": "d4e6",
        "showArrow": false
      },
      {
        "fen": "6k1/5ppp/8/2b5/8/2n1B3/5PPP/2R3K1 w - - 0 1",
        "coach": "Ikki qora figura hujum ostida: c3 oti himoyasiz! Bepul figurani tanlang.",
        "wrongHint": "c1 ruhi bilan himoyasiz c3 otini urib oling.",
        "moveUci": "c1c3",
        "showArrow": false
      },
      {
        "fen": "r3k2r/ppp2ppp/8/3b4/8/2N5/PPP2PPP/R2R2K1 w kq - 0 1",
        "coach": "d5 dagi qora fil himoyasiz! Uni Ot bilan urib oling (+3 ochko).",
        "wrongHint": "c3 oti bilan d5 dagi filni uring.",
        "moveUci": "c3d5",
        "showArrow": false
      },
      {
        "fen": "4r1k1/5ppp/8/8/3q4/5N2/5PPP/4R1K1 w - - 0 1",
        "coach": "Qora Farzin (9 ochko) hujum ostida! Uni Ot (3 ochko) bilan urib, ulkan ustunlikka erishing!",
        "wrongHint": "f3 oti bilan d4 dagi qora Farzinni urib oling.",
        "moveUci": "f3d4",
        "showArrow": false
      },
      {
        "fen": "3r2k1/5ppp/8/3r4/8/1B6/5PPP/3R2K1 w - - 0 1",
        "coach": "d5 dagi qora ruhni d8 ruhi himoya qilyapti. Avval arzonroq Fil (3) bilan urib sifat yuting (+2 ochko)!",
        "wrongHint": "b3 fili bilan d5 dagi ruhni urib oling.",
        "moveUci": "b3d5",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_07",
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconType": "target",
    "title": "Debyut oltin qoidalari",
    "summary": "Markazni egallash, figuralarni tez chiqarish va shoh xavfsizligi.",
    "intro": "O‘yinning dastlabki 10 yurishi butun partiya taqdirini belgilaydi. 6 ta muhim debyut tamoyilini amalda bajaring!",
    "challenges": [
      {
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "coach": "1-qoida: Markazni egallang! e2 piyodasini e4 ga yuring.",
        "wrongHint": "e2 piyodasini e4 katagiga suring.",
        "moveUci": "e2e4",
        "showArrow": true
      },
      {
        "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
        "coach": "2-qoida: Avval Otlarni markazga yaqin chiqaring va raqib piyodasiga hujum qiling.",
        "wrongHint": "g1 otini f3 katagiga chiqaring.",
        "moveUci": "g1f3",
        "showArrow": true
      },
      {
        "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
        "coach": "3-qoida: Fillarni faol diogonallarga chiqaring! f1 filini c4 ga olib chiqib, f7 ni nishonga oling.",
        "wrongHint": "f1 filini c4 katagiga chiqaring.",
        "moveUci": "f1c4",
        "showArrow": false
      },
      {
        "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        "coach": "4-qoida: Shohni tezroq rokirovka bilan xavfsiz joyga oling!",
        "wrongHint": "e1 shohini g1 ga o‘tkazib qisqa rokirovka qiling.",
        "moveUci": "e1g1",
        "showArrow": false
      },
      {
        "fen": "rnb1kbnr/pppp1ppp/8/4p3/4P2q/8/PPPP1PPP/RNBQKBNR w KQkq - 1 3",
        "coach": "5-qoida: Qora farzin h4 ga erta chiqdi. Vahima qilmang — Nc3 bilan e4 ni himoyalab rivojlaning!",
        "wrongHint": "b1 otini c3 katagiga chiqaring.",
        "moveUci": "b1c3",
        "showArrow": false
      },
      {
        "fen": "r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 2 6",
        "coach": "6-qoida: Oxirgi yengil figurani ham o‘yinga kiriting — c1 fili bilan f6 otini bog‘lang!",
        "wrongHint": "c1 filini g5 katagiga chiqaring.",
        "moveUci": "c1g5",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_08",
    "section": 2,
    "sectionTitle": "O‘yin asoslari",
    "theme": "green",
    "iconType": "shield",
    "title": "Himoyalanish san’ati",
    "summary": "Hujum ostidagi figurani qutqarish, qarshi zarba va patdan saqlanish.",
    "intro": "G‘alaba faqat hujum emas — raqib tahdidlarini o‘z vaqtida ko‘ra olish va to‘g‘ri himoyalanish hamdir.",
    "challenges": [
      {
        "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
        "coach": "Qora ot f6 dan e4 piyodangizga hujum qildi. Uni b1 otini chiqarib himoya qiling!",
        "wrongHint": "b1 otini c3 katagiga olib chiqing.",
        "moveUci": "b1c3",
        "showArrow": true
      },
      {
        "fen": "6k1/5ppp/8/8/4b3/8/4RPPP/6K1 w - - 0 1",
        "coach": "Eng yaxshi himoya — qarshi hujum! e4 dagi himoyasiz qora filni Ruh bilan urib oling.",
        "wrongHint": "e2 ruhi bilan e4 dagi filni urib oling.",
        "moveUci": "e2e4",
        "showArrow": false
      },
      {
        "fen": "3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
        "coach": "Qora ruh d1 ga tushib mat qilmoqchi! Qarshi zarba bilan d8 dagi ruhni urib mat qiling!",
        "wrongHint": "d1 ruhi bilan d8 dagi ruhni uring.",
        "moveUci": "d1d8",
        "showArrow": false
      },
      {
        "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 4 3",
        "coach": "Siz Qorasiz! Oqlar Qxf7# (Bolalar mati) bilan tahdid qilmoqda. g7 piyodasini surib hujumni to‘sing!",
        "wrongHint": "g7 piyodasini g6 katagiga surib Farzinga hujum qiling.",
        "moveUci": "g7g6",
        "showArrow": false
      },
      {
        "fen": "6k1/5ppp/8/8/2b5/8/5PPP/3R2K1 w - - 0 1",
        "coach": "Qora fil d8 katagini nazorat qilmayapti. d1 ruhini 8-qatorga olib chiqib o‘yinni hal qiling!",
        "wrongHint": "d1 ruhini d8 katagiga yuring.",
        "moveUci": "d1d8",
        "showArrow": false
      },
      {
        "fen": "7k/5Q2/8/8/8/8/8/6K1 w - - 0 1",
        "coach": "Patdan saqlaning! Qf8 o‘ynasangiz durang bo‘ladi. Shohni g2 ga olib chiqib matga tayyorlaning.",
        "wrongHint": "g1 shohini g2 katagiga yuring.",
        "moveUci": "g1g2",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_09",
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconType": "fork",
    "title": "Vilka (Ikki tomonlama zarba)",
    "summary": "Ot, Piyoda va Farzin bilan bir yurishda 2 ta figuraga hujum qilish.",
    "intro": "Vilka — shaxmatdagi eng samarali taktik qurol. Raqib bir vaqtda ikki figurasini qutqara olmaydi!",
    "challenges": [
      {
        "fen": "6k1/p4ppp/2q5/3N4/8/8/PPP2PPP/6K1 w - - 0 1",
        "coach": "Qirollik vilkasi! d5 otini e7 ga sakratib, bir vaqtda qora Shoh va Farzinga hujum qiling!",
        "wrongHint": "d5 otini e7 katagiga yuring.",
        "moveUci": "d5e7",
        "showArrow": true
      },
      {
        "fen": "r3k2r/ppp2ppp/8/3N4/8/8/PPP2PPP/3R2K1 w kq - 0 1",
        "coach": "c7 katagiga sakrab, bir vaqtda qora Shoh (e8) va burchakdagi a8 Ruhiga vilka bering!",
        "wrongHint": "d5 otini c7 katagiga sakrating.",
        "moveUci": "d5c7",
        "showArrow": false
      },
      {
        "fen": "6k1/5ppp/3n1b2/8/4P3/8/5PPP/6K1 w - - 0 1",
        "coach": "Piyoda vilkasi! Oddiy piyoda bir vaqtda qora Ot (d6) va Filga (f6) hujum qila oladi.",
        "wrongHint": "e4 piyodasini e5 katagiga suring.",
        "moveUci": "e4e5",
        "showArrow": false
      },
      {
        "fen": "r7/5kpp/8/8/8/8/3Q1PPP/6K1 w - - 0 1",
        "coach": "Farzin vilkasi! Bir yurishda ham f7 shohiga shoh bering, ham a8 ruhiga hujum qiling!",
        "wrongHint": "d2 farzinini a2 katagiga olib o‘ting.",
        "moveUci": "d2a2",
        "showArrow": false
      },
      {
        "fen": "6k1/5ppp/8/5n2/8/8/2Q2PKP/8 b - - 0 1",
        "coach": "Endi siz Qorasiz! f5 oti bilan oq Shoh (g2) va oq Farzinga (c2) qirollik vilkasi bering.",
        "wrongHint": "f5 otini e3 katagiga sakrating.",
        "moveUci": "f5e3",
        "showArrow": false
      },
      {
        "fen": "r1bqkb1r/ppp2ppp/2n5/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5",
        "coach": "Mashhur 'Qovurilgan jigar' vilkasi! Ot bilan f7 piyodasini urib, Farzin (d8) va Ruhga (h8) vilka bering!",
        "wrongHint": "g5 oti bilan f7 piyodasini urib oling.",
        "moveUci": "g5f7",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_10",
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconType": "pin",
    "title": "Bog‘lash va Shashka",
    "summary": "Raqib figuralarini bitta chiziqqa tizib, qimmat figuralarni qo‘lga kiritish.",
    "intro": "Bog‘lash (Pin) figurani harakatsiz qoldiradi; Shashka (Skewer) esa oldingi figurani qochirib, orqadagini uradi.",
    "challenges": [
      {
        "fen": "3k4/3q1ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
        "coach": "Qora Farzin o‘z Shohi oldida bog‘langan! Ruh bilan d7 farzinini urib oling.",
        "wrongHint": "d1 ruhi bilan d7 dagi farzinni uring.",
        "moveUci": "d1d7",
        "showArrow": true
      },
      {
        "fen": "4k3/4nppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
        "coach": "e7 dagi qora ot Shoh oldida turibdi. Ruh bilan uni bog‘lab qo‘ying!",
        "wrongHint": "d1 ruhini e1 katagiga olib o‘ting.",
        "moveUci": "d1e1",
        "showArrow": true
      },
      {
        "fen": "8/5p2/5k2/8/8/8/3B2K1/r7 w - - 0 1",
        "coach": "Fil shashkasi! f6 shohiga shoh bering — shoh chekingach a1 ruhini yutasiz!",
        "wrongHint": "d2 filini c3 katagiga olib chiqing.",
        "moveUci": "d2c3",
        "showArrow": false
      },
      {
        "fen": "4k2r/8/8/8/8/8/5PPP/1R4K1 w - - 0 1",
        "coach": "Ruh shashkasi! 8-qatorga chiqib qora Shohga shoh bering — u chekingach h8 ruhini yutasiz!",
        "wrongHint": "b1 ruhini b8 katagiga olib chiqing.",
        "moveUci": "b1b8",
        "showArrow": false
      },
      {
        "fen": "6k1/5p1p/5q2/8/8/2B5/5PPP/6K1 w - - 0 1",
        "coach": "Diogonal bog‘lash: qora Farzin f6 da. Uni Fil bilan urib, hal qiluvchi ustunlik oling!",
        "wrongHint": "c3 fili bilan f6 dagi Farzinni urib oling.",
        "moveUci": "c3f6",
        "showArrow": false
      },
      {
        "fen": "4k3/ppp2ppp/4q3/8/8/8/PPP2PPP/R5K1 w - - 0 1",
        "coach": "Hal qiluvchi bog‘lash! Qora Farzin (e6) va Shoh (e8) bitta vertikalda — Ruh bilan Farzinni bog‘lab yutib oling!",
        "wrongHint": "a1 ruhini e1 katagiga olib o‘ting.",
        "moveUci": "a1e1",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_11",
    "section": 3,
    "sectionTitle": "Taktikalar",
    "theme": "amber",
    "iconType": "bolt",
    "title": "Ochiq hujum va Chalg‘itish",
    "summary": "Orqadagi figuraning yo‘lini ochish va himoyachini chalg‘itish.",
    "intro": "Ochiq hujum (Discovered Attack) va Chalg‘itish (Deflection) 1000–1600 ELO darajasiga chiqishning eng tezkor kalitidir.",
    "challenges": [
      {
        "fen": "3r2k1/p2q1ppp/8/8/8/3B4/5PPP/3R2K1 w - - 0 1",
        "coach": "Ochiq hujum! d3 filini h7 ga olib chiqib shoh bering — bir vaqtda d1 ruhingiz d7 farzinini urishga ochiladi!",
        "wrongHint": "d3 fili bilan h7 piyodasini urib shoh bering.",
        "moveUci": "d3h7",
        "showArrow": true
      },
      {
        "fen": "3qr1k1/p1Q2ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
        "coach": "Chalg‘itish! Qora ruh e8 da d8 ni himoya qilyapti. Farzin bilan d8 ni urib, ruhni chalg‘iting!",
        "wrongHint": "c7 farzini bilan d8 farzinini urib oling (Rxd8 dan keyin Rxd8#!).",
        "moveUci": "c7d8",
        "showArrow": true
      },
      {
        "fen": "5rk1/p4ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
        "coach": "Orqa qatordagi yagona himoyachini yo‘q qiling! Farzinni e8 ga qurbon qiling.",
        "wrongHint": "e2 farzinini e8 katagiga yuring.",
        "moveUci": "e2e8",
        "showArrow": false
      },
      {
        "fen": "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16",
        "coach": "Pol Morfining afsonaviy Opera mati! d7 otini chalg‘itish uchun Farzinni b8 ga qurbon qiling!",
        "wrongHint": "b3 farzinini b8 katagiga yuring (Nxb8 dan keyin Rd8#!).",
        "moveUci": "b3b8",
        "showArrow": false
      },
      {
        "fen": "r4r1k/6pp/7N/3Q4/8/8/5PPP/6K1 w - - 0 1",
        "coach": "Bo‘g‘ma mat (Smothered Mate)! Farzinni g8 ga qurbon qilib, qora shohni o‘z ruhi bilan qamab qo‘ying!",
        "wrongHint": "d5 farzinini g8 katagiga yuring (Rxg8 dan keyin Nf7#!).",
        "moveUci": "d5g8",
        "showArrow": false
      },
      {
        "fen": "5r1k/4Nppp/8/8/8/4R2Q/5PPP/6K1 w - - 0 1",
        "coach": "Anastasiya mati! h7 piyodasini Farzin bilan qurbon qilib, e3 ruhiga h-chizig‘ini oching!",
        "wrongHint": "h3 farzini bilan h7 piyodasini urib shoh bering.",
        "moveUci": "h3h7",
        "showArrow": false
      }
    ]
  },
  {
    "id": "ls_12",
    "section": 4,
    "sectionTitle": "Kuchli daraja",
    "theme": "purple",
    "iconType": "trophy",
    "title": "Endshpil va Qurbonliklar",
    "summary": "Shoh + Ruh mati, kvadrat qoidasi, oppozitsiya va chiroyli qurbonliklar.",
    "intro": "O‘yin yakunida har bir yurish oltindan qimmat. Eng muhim endshpil va qurbonlik usullarini mustahkamlang!",
    "challenges": [
      {
        "fen": "6k1/8/6K1/8/8/8/8/R7 w - - 0 1",
        "coach": "Ruh va Shoh mati: Shohlar qarama-qarshi turibdi — a1 ruhi bilan 8-qatorda mat bering!",
        "wrongHint": "a1 ruhini a8 katagiga olib chiqing.",
        "moveUci": "a1a8",
        "showArrow": true
      },
      {
        "fen": "k7/8/8/8/3p4/8/7K/8 w - - 0 1",
        "coach": "Kvadrat qoidasi: Qora piyoda d1 ga yugurmoqda. Kg3 bilan piyodaning kvadratiga kiring!",
        "wrongHint": "h2 shohini g3 katagiga yuring.",
        "moveUci": "h2g3",
        "showArrow": true
      },
      {
        "fen": "4k3/8/8/4P3/4K3/8/8/8 w - - 0 1",
        "coach": "Oppozitsiya: Shohni piyoda oldiga (f5 ga) olib chiqib, piyodaga farzin yo‘lini oching!",
        "wrongHint": "e4 shohini f5 katagiga yuring.",
        "moveUci": "e4f5",
        "showArrow": false
      },
      {
        "fen": "2kr3r/pp1n1ppp/2p5/8/5B2/2Q5/PPP2PPP/2KR1B1R w - - 0 1",
        "coach": "Boden mati! Ikki Fil bilan mat qilish uchun Farzinni c6 ga qurbon qiling!",
        "wrongHint": "c3 farzini bilan c6 piyodasini urib shoh bering (bxc6 dan keyin Ba6#!).",
        "moveUci": "c3c6",
        "showArrow": false
      },
      {
        "fen": "r2qkbnr/ppp2ppp/2np4/4N3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R w KQkq - 0 5",
        "coach": "Legal mati! f7 zaif nuqtasiga Fil bilan zarba bering.",
        "wrongHint": "c4 fili bilan f7 piyodasini urib shoh bering.",
        "moveUci": "c4f7",
        "showArrow": false
      },
      {
        "fen": "5rk1/p4ppp/1r6/8/2B5/5Q2/5PPP/4R1K1 w - - 0 1",
        "coach": "Master kombinatsiyasi! c4 fili f7 ni bog‘lab turibdi — Farzin bilan f7 ni qurbon qilib, Re8# matini tayyorlang!",
        "wrongHint": "f3 farzini bilan f7 piyodasini urib shoh bering.",
        "moveUci": "f3f7",
        "showArrow": false
      }
    ]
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

