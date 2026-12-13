import { ThemeMode, UserProgress } from '../types/excel';

const PROGRESS_KEY = 'selkerja_progress_v1';
const THEME_KEY = 'selkerja_theme_v1';

const DEFAULT_PROGRESS: UserProgress = {
  completedModuleIds: [],
  examBestScore: null,
  examCompletedAt: null,
};

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedModuleIds: Array.isArray(parsed.completedModuleIds)
        ? parsed.completedModuleIds.filter((id): id is string => typeof id === 'string')
        : [],
      examBestScore: typeof parsed.examBestScore === 'number' ? parsed.examBestScore : null,
      examCompletedAt: typeof parsed.examCompletedAt === 'string' ? parsed.examCompletedAt : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAllProgress(): UserProgress {
  try {
    window.localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_PROGRESS;
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
