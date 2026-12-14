import type { LearnerProfile, LearningStore } from '../types/learning';

const LOCAL_STORAGE_KEY = 'grade3_math_lab_store_v1';

export function createDefaultLearner(id = 'default', name = '小探索家'): LearnerProfile {
  return {
    id,
    name,
    gradeLabel: '小学三年级',
    createdAt: new Date().toISOString(),
    settings: {
      autoReadQuestion: false,
      soundEnabled: true,
      eyeCareMode: true,
    },
    progressByKp: {},
    mistakes: {},
    sessions: [],
  };
}

export function createDefaultStore(): LearningStore {
  const learner = createDefaultLearner();
  return {
    version: 1,
    activeLearnerId: learner.id,
    learners: {
      [learner.id]: learner,
    },
    updatedAt: new Date().toISOString(),
  };
}

export interface NetworkInfo {
  port: number;
  localUrl: string;
  lanUrls: string[];
  storePath: string;
}

export async function fetchNetworkInfo(): Promise<NetworkInfo | null> {
  try {
    const res = await fetch('/api/network-info');
    if (!res.ok) return null;
    return (await res.json()) as NetworkInfo;
  } catch {
    return null;
  }
}

export async function loadLearningStore(): Promise<{
  store: LearningStore;
  storageMode: 'local-file' | 'browser-only';
}> {
  // 1. Try local Node JSON persistence API first
  try {
    const res = await fetch('/api/store');
    if (res.ok) {
      const payload = (await res.json()) as { exists: boolean; data: LearningStore | null };
      if (payload.exists && payload.data && payload.data.version === 1) {
        // Mirror to localStorage as warm cache
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload.data));
        } catch {
          // ignore quota error
        }
        return { store: payload.data, storageMode: 'local-file' };
      }

      // If local file doesn't exist yet, check if browser has existing data to migrate
      const browserRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (browserRaw) {
        const parsed = JSON.parse(browserRaw) as LearningStore;
        if (parsed?.version === 1) {
          await saveLearningStore(parsed);
          return { store: parsed, storageMode: 'local-file' };
        }
      }

      const fresh = createDefaultStore();
      await saveLearningStore(fresh);
      return { store: fresh, storageMode: 'local-file' };
    }
  } catch {
    // Fallback to browser storage when running purely static
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LearningStore;
      if (parsed?.version === 1) {
        return { store: parsed, storageMode: 'browser-only' };
      }
    }
  } catch {
    // ignore corrupted cache
  }

  const fresh = createDefaultStore();
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // ignore
  }
  return { store: fresh, storageMode: 'browser-only' };
}

export async function saveLearningStore(
  store: LearningStore
): Promise<'local-file' | 'browser-only'> {
  const payload = JSON.stringify(store, null, 2);
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, payload);
  } catch {
    // ignore
  }

  try {
    const res = await fetch('/api/store', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });
    if (res.ok) return 'local-file';
  } catch {
    // fallback
  }
  return 'browser-only';
}

export function exportStoreAsFile(store: LearningStore) {
  const blob = new Blob([JSON.stringify(store, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `三年级数学学习档案_${dateTag}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
