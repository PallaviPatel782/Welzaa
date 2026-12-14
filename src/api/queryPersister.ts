import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';

const QUERY_CACHE_STORAGE_KEY = '@welzaa_rq_cache_v1';
const MAX_CACHE_AGE_MS = 1000 * 60 * 60 * 24;
const MAX_PERSISTED_QUERIES = 40;
const SAVE_DEBOUNCE_MS = 600;

interface PersistedQueryEntry {
  queryKey: readonly unknown[];
  data: unknown;
  dataUpdatedAt: number;
}

interface PersistedQueryPayload {
  savedAt: number;
  queries: PersistedQueryEntry[];
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let unsubscribePersistence: (() => void) | null = null;

const persistNow = async (queryClient: QueryClient): Promise<void> => {
  try {
    const now = Date.now();
    const allQueries = queryClient.getQueryCache().getAll();

    const validQueries: PersistedQueryEntry[] = allQueries
      .filter(
        query =>
          query.state.status === 'success' &&
          query.state.data !== undefined &&
          query.state.dataUpdatedAt > 0 &&
          now - query.state.dataUpdatedAt <= MAX_CACHE_AGE_MS,
      )
      .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt)
      .slice(0, MAX_PERSISTED_QUERIES)
      .map(query => ({
        queryKey: query.queryKey,
        data: query.state.data,
        dataUpdatedAt: query.state.dataUpdatedAt,
      }));

    const payload: PersistedQueryPayload = {
      savedAt: now,
      queries: validQueries,
    };

    await AsyncStorage.setItem(QUERY_CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.log('[QueryCache] Persist error:', err);
  }
};

export const hydrateQueryCache = async (queryClient: QueryClient): Promise<void> => {
  try {
    const raw = await AsyncStorage.getItem(QUERY_CACHE_STORAGE_KEY);
    if (!raw) return;

    const parsed: PersistedQueryPayload = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.queries)) return;

    const now = Date.now();
    for (const entry of parsed.queries) {
      if (
        !entry ||
        !Array.isArray(entry.queryKey) ||
        entry.data === undefined ||
        typeof entry.dataUpdatedAt !== 'number'
      ) {
        continue;
      }

      if (now - entry.dataUpdatedAt > MAX_CACHE_AGE_MS) {
        continue;
      }

      const existing = queryClient.getQueryData(entry.queryKey);
      if (existing === undefined) {
        queryClient.setQueryData(entry.queryKey, entry.data, {
          updatedAt: entry.dataUpdatedAt,
        });
      }
    }
  } catch (err) {
    console.log('[QueryCache] Hydrate error:', err);
  }
};

export const setupQueryCachePersistence = (queryClient: QueryClient): (() => void) => {
  if (unsubscribePersistence) {
    unsubscribePersistence();
  }

  unsubscribePersistence = queryClient.getQueryCache().subscribe(event => {
    if (event.type === 'updated' && event.action?.type === 'success') {
      if (saveTimer) {
        clearTimeout(saveTimer);
      }
      saveTimer = setTimeout(() => {
        persistNow(queryClient);
      }, SAVE_DEBOUNCE_MS);
    }
  });

  return () => {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (unsubscribePersistence) {
      unsubscribePersistence();
      unsubscribePersistence = null;
    }
  };
};

export const clearPersistedQueryCache = async (): Promise<void> => {
  try {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    await AsyncStorage.removeItem(QUERY_CACHE_STORAGE_KEY);
  } catch (err) {
    console.log('[QueryCache] Clear error:', err);
  }
};
