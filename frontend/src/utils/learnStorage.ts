export interface LearnProgress {
  completedLessons: string[];
  completedOpenings: string[];
}

const STORAGE_KEY = 'chess_bot_learn_progress_v1';

const DEFAULT_PROGRESS: LearnProgress = {
  completedLessons: [],
  completedOpenings: [],
};

export function loadLearnProgress(): LearnProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons
        : [],
      completedOpenings: Array.isArray(parsed.completedOpenings)
        ? parsed.completedOpenings
        : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function markLessonCompleted(lessonId: string): LearnProgress {
  const cur = loadLearnProgress();
  if (!cur.completedLessons.includes(lessonId)) {
    cur.completedLessons = [...cur.completedLessons, lessonId];
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cur));
  } catch {
    // ignore
  }
  return cur;
}

export function markOpeningCompleted(openingId: string): LearnProgress {
  const cur = loadLearnProgress();
  if (!cur.completedOpenings.includes(openingId)) {
    cur.completedOpenings = [...cur.completedOpenings, openingId];
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cur));
  } catch {
    // ignore
  }
  return cur;
}

