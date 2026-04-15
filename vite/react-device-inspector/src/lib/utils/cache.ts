import { logger } from './logger';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const globalCache = new Map<string, any>();

/**
 * Retrieves a value from the cache or executes the fetcher function.
 * Caches promises so concurrent calls wait for the same resolution.
 */
export const getCachedOrFetch = async <T>(key: string, fetchFn: () => Promise<T> | T): Promise<T | null> => {
    if (globalCache.has(key)) {
        return globalCache.get(key);
    }

    try {
        const result = fetchFn();
        // Set the cache immediately to prevent race conditions
        globalCache.set(key, result);
        return await result;
    } catch (error) {
        logger.error(`Error fetching cached value for ${key}:`, error);
        globalCache.delete(key);
        return null;
    }
};