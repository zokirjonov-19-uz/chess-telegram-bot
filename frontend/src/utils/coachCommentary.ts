import { Chess, PieceSymbol, Square } from 'chess.js';
import { MoveRating } from '../engine/moveClassifier';
import { PuzzleItem } from '../data/fallbackPuzzles';

const PIECE_UZ_ACC: Record<PieceSymbol, string> = {
  p: 'piyodani',
  n: 'otni',
  b: 'filni',
  r: 'ruhni',
  q: 'farzinni',
  k: 'shohni',
};

const PIECE_UZ_MY: Record<PieceSymbol, string> = {
  p: 'piyodamni',
  n: 'otimni',
  b: 'filimni',
  r: 'ruhimni',
  q: 'farzinimni',
  k: 'shohimni',
};

/**
 * Generates a specific, helpful Chess.com-style Coach goal hint for a puzzle
 * by inspecting both its themes and the actual winning line on the board.
 */
export function getPuzzleCoachGoal(
  item: PuzzleItem,
  solverColor: 'w' | 'b'
): string {
  const sideLabel = solverColor === 'w' ? 'Oqlar' : 'Qoralar';
  const themes = (item.themes || '').toLowerCase();

  // Simulate the solution moves to detect mate, promotion, or high-value captures
  let endsInMate = false;
  let hasPromotion = false;
  let bestCaptured: PieceSymbol | null = null;
  const rankOrder: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  try {
    const sim = new Chess(item.fen);
    const moves = item.moves.trim().split(/\s+/);
    for (let i = 0; i < moves.length; i++) {
      const u = moves[i];
      if (!u || u.length < 4) break;
      const mv = sim.move({
        from: u.slice(0, 2) as Square,
        to: u.slice(2, 4) as Square,
        promotion: u.length === 5 ? u[4] : 'q',
      });
      if (!mv) break;
      if (i >= 1 && mv.color === solverColor) {
        if (mv.promotion) hasPromotion = true;
        if (mv.captured) {
          if (!bestCaptured || rankOrder[mv.captured] > rankOrder[bestCaptured]) {
            bestCaptured = mv.captured;
          }
        }
      }
    }
    if (sim.isCheckmate()) endsInMate = true;
  } catch {
    // ignore simulation errors
  }

  if (themes.includes('backrankmate')) {
    return `${sideLabel} yuradi. Raqibning orqa qatori zaif — mat berish yo‘lini toping!`;
  }
  if (themes.includes('smotheredmate')) {
    return `${sideLabel} yuradi. Raqib shohi qamalgan — bo‘g‘ma mat bering!`;
  }
  if (themes.includes('matein1')) {
    return `${sideLabel} yuradi. 1 yurishda mat qiling!`;
  }
  if (themes.includes('matein2')) {
    return `${sideLabel} yuradi. 2 yurishda majburiy mat bering!`;
  }
  if (themes.includes('matein3') || themes.includes('matein4') || endsInMate || themes.includes('mate')) {
    return `${sideLabel} yuradi. Raqib shohiga aniq hujum bilan mat bering!`;
  }
  if (hasPromotion || themes.includes('promotion')) {
    return `${sideLabel} yuradi. Piyodani oxirgi qatorga olib chiqib Farzinga aylantiring!`;
  }
  if (themes.includes('fork')) {
    return bestCaptured && rankOrder[bestCaptured] >= 5
      ? `${sideLabel} yuradi. Vilka (ikki tomonlama zarba) bilan raqib ${PIECE_UZ_ACC[bestCaptured]} yutib oling!`
      : `${sideLabel} yuradi. Bir yurishda ikki nishonga hujum (vilka) qiling!`;
  }
  if (themes.includes('skewer')) {
    return `${sideLabel} yuradi. Shashka zarbasi bilan orqadagi qimmat figurani yutib oling!`;
  }
  if (themes.includes('pin')) {
    return `${sideLabel} yuradi. Bog‘langan figuradan foydalanib material yuting!`;
  }
  if (themes.includes('discoveredattack')) {
    return `${sideLabel} yuradi. Ochiq hujum uyushtirib ustunlikka erishing!`;
  }
  if (themes.includes('sacrifice')) {
    return `${sideLabel} yuradi. Hal qiluvchi hujum uchun dadil qurbonlik qiling!`;
  }
  if (themes.includes('deflection')) {
    return `${sideLabel} yuradi. Muhim himoyachini chalg‘itib zarba bering!`;
  }
  if (themes.includes('trappedpiece')) {
    return `${sideLabel} yuradi. Qochish katagi qolmagan raqib figurasini ushlang!`;
  }
  if (bestCaptured === 'q') {
    return `${sideLabel} yuradi. Raqib farzinini yutib olish yo‘lini toping!`;
  }
  if (bestCaptured === 'r') {
    return `${sideLabel} yuradi. Raqib ruhini qo‘lga kiritish imkoniyatini toping!`;
  }
  if (bestCaptured === 'n' || bestCaptured === 'b') {
    return `${sideLabel} yuradi. Raqibning himoyasiz ${PIECE_UZ_ACC[bestCaptured]} yutib oling!`;
  }
  if (themes.includes('endgame')) {
    return `${sideLabel} yuradi. Endshpilda eng aniq yutuvchi yurishni toping!`;
  }

  return `${sideLabel} yuradi. Pozitsiyadagi eng kuchli taktik yurishni toping!`;
}

interface CoachMoveInput {
  san: string;
  captured?: PieceSymbol;
  isCheck: boolean;
  isCheckmate: boolean;
  isCastle: boolean;
  isPlayerMove: boolean;
  rating?: MoveRating;
  moveNumber: number;
}

/**
 * Instant Chess.com-style Coach commentary after a move (before or after engine rating).
 */
export function getCoachImmediateComment(input: CoachMoveInput): string {
  const { san, captured, isCheck, isCheckmate, isCastle, isPlayerMove, moveNumber } = input;

  if (isCheckmate) {
    return isPlayerMove
      ? 'Mat! Meni yengdingiz — ajoyib partiya bo‘ldi!'
      : 'Mat bo‘ldi! Yaxshi harakat qildingiz, xatolarni tahlilda ko‘rib chiqamiz.';
  }

  if (isPlayerMove) {
    if (isCastle) {
      return 'Rokirovka — juda to‘g‘ri qaror! Shohingiz endi xavfsiz qal’ada.';
    }
    if (captured === 'q') {
      return `Farzinimni urib oldingiz (${san})! Qoyil, bunday imkoniyatni qo‘ldan boy bermadingiz.`;
    }
    if (captured === 'r') {
      return `Mening ruhimni oldingiz (${san}). Barakalla — figuralarni himoyasiz qoldirib bo‘lmaydi!`;
    }
    if (captured === 'b' || captured === 'n') {
      return `Ajoyib! ${PIECE_UZ_MY[captured]} urib oldingiz (${san}). Endi ustunlik siz tomonda.`;
    }
    if (isCheck) {
      return `Shoh (${san})! Shohimni himoya qilishga majbur qilyapsiz.`;
    }
    if (moveNumber <= 3) {
      return `${san} — markaz uchun yaxshi kurash! Figuralaringizni faol o‘yinga kiritishda davom eting.`;
    }
    return `${san} yurishini bajardingiz. Qani, bunga munosib javob topay...`;
  } else {
    // Coach's own reply commentary
    if (captured === 'q') {
      return `Farziningizni urib oldim (${san})! Keyingi safar uni yaxshiroq himoya qiling.`;
    }
    if (captured === 'r' || captured === 'b' || captured === 'n') {
      return `${san} bilan ${PIECE_UZ_ACC[captured]} oldim. Ehtiyot bo‘ling, himoyasiz figuralarga diqqat qiling!`;
    }
    if (isCheck) {
      return `Sizga shoh berdim (${san})! Shohingizni qutqarish yo‘lini toping.`;
    }
    if (isCastle) {
      return `Men ham rokirovka qildim (${san}). Endi o‘yin o‘rtasiga tayyormiz!`;
    }
    const replies = [
      `Men ${san} yurdim. Pozitsiyaga qarang — qanday reja tuzasiz?`,
      `Javobim: ${san}. Raqib tahdidlarini tekshirib keyin yuring!`,
      `${san} bilan javob qaytardim. Endi sizning navbatingiz!`,
      `${san} yurishini tanladim. Figuralaringizni faolroq kataklarga joylashtiring.`,
    ];
    return replies[moveNumber % replies.length];
  }
}

/**
 * Upgraded commentary once Stockfish evaluates the player's move quality.
 */
export function getCoachRatedComment(
  san: string,
  rating: MoveRating,
  captured?: PieceSymbol
): string {
  switch (rating) {
    case 'brilliant':
      return `✨ Brilliant (${san})!! Xuddi grossmeysterdek kutilmagan va kuchli zarba!`;
    case 'great':
      return `❗ Ajoyib topilma (${san})! Pozitsiyadagi yagona eng kuchli yurishni topdingiz.`;
    case 'best':
      return captured && (captured === 'q' || captured === 'r')
        ? `Zo‘r! ${san} bilan ${PIECE_UZ_MY[captured]} yutdingiz — eng kuchli yurish!`
        : `✅ Eng yaxshi yurish (${san})! Juda aniq o‘ynayapsiz.`;
    case 'excellent':
      return `👍 A’lo yurish (${san})! Pozitsiyangiz borgan sari kuchaymoqda.`;
    case 'good':
      return `Yaxshi va ishonchli yurish (${san}). Rejangizni davom ettiring!`;
    case 'book':
      return `📖 Nazariy debyut yurishi (${san}). O‘yinni juda savodli boshladingiz!`;
    case 'inaccuracy':
      return `⚠️ Kichik noaniqlik (${san}). Yomon emas, lekin bundan ham faolroq yurish bor edi.`;
    case 'mistake':
      return `❓ Xato (${san})! Bu yurish tashabbusni biroz boy berdi — xohlasangiz Undo bosib qayta urinib ko‘ring.`;
    case 'miss':
      return `Taktik imkoniyat qo‘ldan chiqdi (${san}). Raqibning zaif nuqtalariga diqqat qiling!`;
    case 'blunder':
      return `❌ Qo‘pol xato (${san})! Figurangiz yoki shohingiz xavf ostida qoldi — Undo bosib qayta ko‘rishingiz mumkin.`;
    default:
      return `${san} yurildi.`;
  }
}

export function getCoachGameOverComment(outcome: 'win' | 'loss' | 'draw'): string {
  if (outcome === 'win') {
    return 'Meni yengdingiz! Ajoyib partiya bo‘ldi. Yana bir o‘yin o‘ynaymizmi?';
  }
  if (outcome === 'loss') {
    return 'Bu safar men ustun keldim, lekin yaxshi kurashdingiz! Game Review’da xatolarni tahlil qilamiz.';
  }
  return 'Teng kurash — munosib durang! Yana bir bor kuch sinashamizmi?';
}

