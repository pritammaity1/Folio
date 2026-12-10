interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const valueCache = new Map<string, CacheEntry<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();

const DEFAULT_TTL_MS = 60_000;

export function getCachedValue<T>(key: string): T | undefined {
  const entry = valueCache.get(key);
  if (!entry) {
    return undefined;
  }

  if (Date.now() > entry.expiresAt) {
    valueCache.delete(key);
    return undefined;
  }

  return entry.value as T;
}

export function setCachedValue<T>(
  key: string,
  value: T,
  ttlMs = DEFAULT_TTL_MS,
): void {
  valueCache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

export async function cachedQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = DEFAULT_TTL_MS,
): Promise<T> {
  const cached = getCachedValue<T>(key);
  if (cached !== undefined) {
    return cached;
  }

  const inflight = inflightRequests.get(key) as Promise<T> | undefined;
  if (inflight) {
    return inflight;
  }

  const request = fetcher()
    .then((result) => {
      setCachedValue(key, result, ttlMs);
      inflightRequests.delete(key);
      return result;
    })
    .catch((error) => {
      inflightRequests.delete(key);
      throw error;
    });

  inflightRequests.set(key, request);
  return request;
}

export function invalidateCachePrefix(prefix: string): void {
  for (const key of valueCache.keys()) {
    if (key.startsWith(prefix)) {
      valueCache.delete(key);
    }
  }
  for (const key of inflightRequests.keys()) {
    if (key.startsWith(prefix)) {
      inflightRequests.delete(key);
    }
  }
}

export function invalidateCacheKey(key: string): void {
  valueCache.delete(key);
  inflightRequests.delete(key);
}

export function clearQueryCache(): void {
  valueCache.clear();
  inflightRequests.clear();
}
