import type { LearningStoreState, UserNote, ComparisonPreset, QuizMistake, RecentItem } from '../types';

const DB_NAME = 'world-atlas-pwa-db';
const DB_VERSION = 1;
const STORE_NAME = 'learning_state';
const STATE_KEY = 'primary';

export const DEFAULT_LEARNING_STATE: LearningStoreState = {
  studiedCountries: [],
  studiedTopics: [],
  bookmarkedCountries: [],
  bookmarkedItems: [],
  notes: [],
  recentViews: [],
  comparisonPresets: [
    {
      id: 'preset-major-economies',
      name: '中美德日经济体对比',
      countryIso2s: ['cn', 'us', 'de', 'jp'],
      createdAt: 1735689600000,
    },
    {
      id: 'preset-brics-core',
      name: '中印巴南新兴经济体',
      countryIso2s: ['cn', 'in', 'br', 'za'],
      createdAt: 1735689600000,
    },
  ],
  quizStats: {
    total: 0,
    correct: 0,
    byMode: {},
  },
  mistakes: [],
  theme: 'system',
};

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadLearningState(): Promise<LearningStoreState> {
  try {
    const db = await openDB();
    const data = await new Promise<LearningStoreState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
      req.onsuccess = () => resolve(req.result as LearningStoreState | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (data && typeof data === 'object') {
      return {
        ...DEFAULT_LEARNING_STATE,
        ...data,
        quizStats: {
          ...DEFAULT_LEARNING_STATE.quizStats,
          ...(data.quizStats ?? {}),
        },
      };
    }
  } catch {
    // Fallback to localStorage if IndexedDB is blocked in private mode
    try {
      const raw = localStorage.getItem(DB_NAME);
      if (raw) {
        return { ...DEFAULT_LEARNING_STATE, ...JSON.parse(raw) };
      }
    } catch {
      // Ignore storage error
    }
  }
  return DEFAULT_LEARNING_STATE;
}

export async function saveLearningState(state: LearningStoreState): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    try {
      localStorage.setItem(DB_NAME, JSON.stringify(state));
    } catch {
      // Ignore quota error
    }
  }
}

export async function clearLearningState(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(DB_NAME);
  } catch {
    // Ignore
  }
}

export function exportLearningJSON(state: LearningStoreState): string {
  return JSON.stringify(
    {
      schema: 'world-atlas-pwa-backup-v1',
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function parseLearningJSON(jsonText: string): LearningStoreState {
  const parsed = JSON.parse(jsonText);
  const raw = parsed?.schema === 'world-atlas-pwa-backup-v1' ? parsed.data : parsed;
  if (!raw || typeof raw !== 'object') {
    throw new Error('导入的 JSON 格式无效');
  }
  return {
    ...DEFAULT_LEARNING_STATE,
    studiedCountries: Array.isArray(raw.studiedCountries) ? raw.studiedCountries : [],
    studiedTopics: Array.isArray(raw.studiedTopics) ? raw.studiedTopics : [],
    bookmarkedCountries: Array.isArray(raw.bookmarkedCountries) ? raw.bookmarkedCountries : [],
    bookmarkedItems: Array.isArray(raw.bookmarkedItems) ? raw.bookmarkedItems : [],
    notes: Array.isArray(raw.notes) ? (raw.notes as UserNote[]) : [],
    recentViews: Array.isArray(raw.recentViews) ? (raw.recentViews as RecentItem[]) : [],
    comparisonPresets: Array.isArray(raw.comparisonPresets)
      ? (raw.comparisonPresets as ComparisonPreset[])
      : DEFAULT_LEARNING_STATE.comparisonPresets,
    quizStats: raw.quizStats ?? DEFAULT_LEARNING_STATE.quizStats,
    mistakes: Array.isArray(raw.mistakes) ? (raw.mistakes as QuizMistake[]) : [],
    theme: raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system' ? raw.theme : 'system',
  };
}
