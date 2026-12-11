export interface SavedGameRecord {
  id: string;
  dateIso: string;
  mode: 'bot' | 'friend';
  opponentName: string;
  myColor: 'w' | 'b';
  whiteName: string;
  blackName: string;
  outcome: 'win' | 'loss' | 'draw';
  resultTitle: string;
  reason: string;
  movesCount: number;
  timeLabel: string;
  pgn: string;
}

const STORAGE_KEY = 'chess_bot_history_v1';
const MAX_GAMES = 40;

export function loadGameHistory(): SavedGameRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGameToHistory(record: SavedGameRecord): SavedGameRecord[] {
  const existing = loadGameHistory().filter((g) => g.id !== record.id);
  const updated = [record, ...existing].slice(0, MAX_GAMES);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // storage quota ignored
  }
  return updated;
}

export function deleteGameFromHistory(id: string): SavedGameRecord[] {
  const updated = loadGameHistory().filter((g) => g.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function clearGameHistory(): SavedGameRecord[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return [];
}

export function computeStats(games: SavedGameRecord[]): {
  total: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
} {
  let wins = 0;
  let draws = 0;
  let losses = 0;
  for (const g of games) {
    if (g.outcome === 'win') wins++;
    else if (g.outcome === 'draw') draws++;
    else losses++;
  }
  const total = games.length;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
  return { total, wins, draws, losses, winRate };
}

export function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    const day = String(d.getDate()).padStart(2, '0');
    const mon = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${day}.${mon} ${hh}:${mm}`;
  } catch {
    return '';
  }
}

