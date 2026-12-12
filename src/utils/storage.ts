import type { OptionKey, Question, UserProgress } from '../types/quiz';

const STORAGE_KEY = 'philosophy_trainer_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  masteredIds: [],
  mistakeIds: [],
  sectionStats: {},
  shuffleOptions: false,
  instantFeedback: true,
  activeSession: null,
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      mistakeIds: Array.isArray(parsed.mistakeIds) ? parsed.mistakeIds : [],
      sectionStats:
        parsed.sectionStats && typeof parsed.sectionStats === 'object'
          ? parsed.sectionStats
          : {},
      shuffleOptions:
        typeof parsed.shuffleOptions === 'boolean' ? parsed.shuffleOptions : false,
      instantFeedback:
        typeof parsed.instantFeedback === 'boolean' ? parsed.instantFeedback : true,
      activeSession: parsed.activeSession ?? null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function clearProgress(): UserProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_PROGRESS };
}

export function buildOptionOrderMap(
  questions: Question[],
  shuffle: boolean
): Record<number, OptionKey[]> {
  const map: Record<number, OptionKey[]> = {};
  for (const q of questions) {
    const keys = q.options.map((o) => o.key);
    if (shuffle) {
      for (let i = keys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [keys[i], keys[j]] = [keys[j], keys[i]];
      }
    }
    map[q.id] = keys;
  }
  return map;
}

export function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as { standalone?: boolean }).standalone);
  return isIOS && !isStandalone;
}
