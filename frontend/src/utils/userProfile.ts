export interface RatingBucket {
  elo: number;
  games: number;
}

export interface UserHomeProfile {
  dailyStreak: number;
  lastActiveDate: string;
  dailyPuzzleStreak: number;
  lastDailyPuzzleDate: string;
  ratings: {
    bullet: RatingBucket;
    blitz: RatingBucket;
    rapid: RatingBucket;
  };
}

const PROFILE_KEY = 'chess_bot_home_profile_v1';

export function getTodayLocalStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayLocalStr(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_HOME_PROFILE: UserHomeProfile = {
  dailyStreak: 1,
  lastActiveDate: '',
  dailyPuzzleStreak: 0,
  lastDailyPuzzleDate: '',
  ratings: {
    bullet: { elo: 400, games: 0 },
    blitz: { elo: 400, games: 0 },
    rapid: { elo: 400, games: 0 },
  },
};

export function saveUserHomeProfile(profile: UserHomeProfile): UserHomeProfile {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
  return profile;
}

export function loadUserHomeProfile(): UserHomeProfile {
  const today = getTodayLocalStr();
  const yesterday = getYesterdayLocalStr();

  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      return saveUserHomeProfile({
        ...DEFAULT_HOME_PROFILE,
        dailyStreak: 1,
        lastActiveDate: today,
      });
    }
    const parsed = JSON.parse(raw);
    const prof: UserHomeProfile = {
      dailyStreak: typeof parsed.dailyStreak === 'number' ? parsed.dailyStreak : 1,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : '',
      dailyPuzzleStreak: typeof parsed.dailyPuzzleStreak === 'number' ? parsed.dailyPuzzleStreak : 0,
      lastDailyPuzzleDate: typeof parsed.lastDailyPuzzleDate === 'string' ? parsed.lastDailyPuzzleDate : '',
      ratings: {
        bullet: {
          elo: Number(parsed?.ratings?.bullet?.elo) || 400,
          games: Number(parsed?.ratings?.bullet?.games) || 0,
        },
        blitz: {
          elo: Number(parsed?.ratings?.blitz?.elo) || 400,
          games: Number(parsed?.ratings?.blitz?.games) || 0,
        },
        rapid: {
          elo: Number(parsed?.ratings?.rapid?.elo) || 400,
          games: Number(parsed?.ratings?.rapid?.games) || 0,
        },
      },
    };

    // Update daily app-visit streak cleanly
    if (prof.lastActiveDate !== today) {
      if (prof.lastActiveDate === yesterday) {
        prof.dailyStreak = Math.max(1, prof.dailyStreak + 1);
      } else {
        prof.dailyStreak = 1;
      }
      prof.lastActiveDate = today;
      saveUserHomeProfile(prof);
    }

    // Reset daily puzzle streak display if user missed yesterday AND hasn't solved today
    if (
      prof.lastDailyPuzzleDate &&
      prof.lastDailyPuzzleDate !== today &&
      prof.lastDailyPuzzleDate !== yesterday
    ) {
      prof.dailyPuzzleStreak = 0;
      saveUserHomeProfile(prof);
    }

    return prof;
  } catch {
    return {
      ...DEFAULT_HOME_PROFILE,
      dailyStreak: 1,
      lastActiveDate: today,
    };
  }
}

export function markDailyPuzzleSolved(dateStr?: string): UserHomeProfile {
  const today = dateStr || getTodayLocalStr();
  const yesterday = getYesterdayLocalStr();
  const cur = loadUserHomeProfile();

  if (cur.lastDailyPuzzleDate === today) {
    return cur;
  }

  const nextStreak =
    cur.lastDailyPuzzleDate === yesterday ? cur.dailyPuzzleStreak + 1 : 1;

  return saveUserHomeProfile({
    ...cur,
    dailyPuzzleStreak: nextStreak,
    lastDailyPuzzleDate: today,
  });
}

export function isDailyPuzzleSolvedToday(profile: UserHomeProfile): boolean {
  return profile.lastDailyPuzzleDate === getTodayLocalStr();
}

export function updateRatingAfterGame(
  group: 'none' | 'bullet' | 'blitz' | 'rapid',
  opponentElo: number,
  outcome: 'win' | 'loss' | 'draw'
): UserHomeProfile {
  const cur = loadUserHomeProfile();
  if (group === 'none') return cur;

  const bucket = cur.ratings[group];
  const score = outcome === 'win' ? 1 : outcome === 'draw' ? 0.5 : 0;
  const expected = 1 / (1 + Math.pow(10, (opponentElo - bucket.elo) / 400));
  const kFactor = bucket.games < 10 ? 40 : 24;
  const rawDelta = Math.round(kFactor * (score - expected));
  const delta = outcome === 'win' ? Math.max(4, rawDelta) : outcome === 'loss' ? Math.min(-4, rawDelta) : rawDelta;
  const nextElo = Math.max(100, Math.min(3000, bucket.elo + delta));

  return saveUserHomeProfile({
    ...cur,
    ratings: {
      ...cur.ratings,
      [group]: {
        elo: nextElo,
        games: bucket.games + 1,
      },
    },
  });
}

