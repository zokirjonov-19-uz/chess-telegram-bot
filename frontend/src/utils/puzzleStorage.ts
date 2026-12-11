export interface PuzzleProfile {
  elo: number;
  streak: number;
  bestStreak: number;
  solvedCount: number;
  solvedIds: string[];
  bestRush3: number;
  bestRush5: number;
  bestSurvival: number;
}

const STORAGE_KEY = 'chess_bot_puzzle_profile_v1';

const DEFAULT_PROFILE: PuzzleProfile = {
  elo: 600,
  streak: 0,
  bestStreak: 0,
  solvedCount: 0,
  solvedIds: [],
  bestRush3: 0,
  bestRush5: 0,
  bestSurvival: 0,
};

export function loadPuzzleProfile(): PuzzleProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function savePuzzleProfile(profile: PuzzleProfile): PuzzleProfile {
  const trimmed: PuzzleProfile = {
    ...profile,
    solvedIds: profile.solvedIds.slice(-180),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
  return trimmed;
}

export function calculateNewElo(
  playerElo: number,
  puzzleElo: number,
  solved: boolean
): { newElo: number; delta: number } {
  const K = 32;
  const expected = 1 / (1 + Math.pow(10, (puzzleElo - playerElo) / 400));
  const score = solved ? 1 : 0;
  let delta = Math.round(K * (score - expected));
  if (solved && delta < 5) delta = 5;
  if (!solved && delta > -5) delta = -5;
  const newElo = Math.max(200, Math.min(3000, playerElo + delta));
  return { newElo, delta: newElo - playerElo };
}

