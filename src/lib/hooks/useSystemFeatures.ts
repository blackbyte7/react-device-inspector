import { useEffect, useState, useSyncExternalStore } from 'react';
import type { FeatureSupport } from '../types';
import { logger } from '../utils/logger';
import { getCachedOrFetch } from '../utils/cache';
import { inspectGraphicsCapabilities } from './useHardwareAndMedia';

const hashFingerprint = (input: string): string => {
    let h1 = 0xdeadbeef ^ input.length;
    let h2 = 0x41c6ce57 ^ input.length;

    for (let i = 0; i < input.length; i++) {
        const ch = input.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }

    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);

    const hex = (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
    return btoa(hex);
};

const checkStorageAvailable = (type: 'localStorage' | 'sessionStorage'): boolean => {
    if (typeof window === 'undefined') return false;
    try {
        const storage = window[type];
        if (!storage) return false;
        const testKey = '__device_inspector_test__';
        storage.setItem(testKey, testKey);
        storage.removeItem(testKey);
        return true;
    } catch {
        return false;
    }
};

const computeFingerprint = (): string | null => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
        return null;
    }
    try {
        const hasLocalStorage = checkStorageAvailable('localStorage');
        let hasIndexedDB = false;
        try {
            hasIndexedDB = Boolean(window.indexedDB);
        } catch {
            hasIndexedDB = false;
        }

        const components = [
            navigator.userAgent,
            navigator.language,
            new Date().getTimezoneOffset(),
            hasIndexedDB,
            hasLocalStorage,
            Boolean('openDatabase' in window),
            document.documentElement?.clientWidth ?? 0,
            document.documentElement?.clientHeight ?? 0,
            window.screen?.colorDepth ?? 24,
        ];
        return hashFingerprint(components.join('###'));
    } catch (error) {
        logger.error('Error generating device fingerprint', error);
        return null;
    }
};

const subscribeOnlineStatus = (callback: () => void) => {
    window.addEventListener('online', callback);
    window.addEventListener('offline', callback);
    return () => {
        window.removeEventListener('online', callback);
        window.removeEventListener('offline', callback);
    };
};

const getOnlineSnapshot = () => navigator.onLine;
const getOnlineServerSnapshot = () => true;

const subscribeLanguage = (callback: () => void) => {
    window.addEventListener('languagechange', callback);
    return () => window.removeEventListener('languagechange', callback);
};

const getLanguageSnapshot = () => navigator.language || 'en-US';
const getLanguageServerSnapshot = () => 'en-US';

export const useSystemFeatures = () => {
    const isBrowser = typeof window !== 'undefined';

    const onlineStatus = useSyncExternalStore(
        subscribeOnlineStatus,
        getOnlineSnapshot,
        getOnlineServerSnapshot
    );

    const languagePreference = useSyncExternalStore(
        subscribeLanguage,
        getLanguageSnapshot,
        getLanguageServerSnapshot
    );

    // Lazy state initializer avoids synchronous setState inside useEffect
    const [deviceFingerprint] = useState<string | null>(computeFingerprint);

    const [featureSupport, setFeatureSupport] = useState<FeatureSupport>({
        webGL: false,
        webGL2: false,
        webWorkers: false,
        localStorage: false,
        sessionStorage: false,
        geolocation: false,
        webSockets: false,
        webRTC: false,
        touchEvents: false,
        clipboard: false,
        webP: false,
        webAssembly: false,
        indexedDB: false,
        serviceWorker: false,
    });

    useEffect(() => {
        if (!isBrowser) return;
        let isMounted = true;

        const detectFeatures = async () => {
            const graphics = await getCachedOrFetch('graphics', inspectGraphicsCapabilities);
            if (!isMounted) return;

            let hasIndexedDB = false;
            try {
                hasIndexedDB = 'indexedDB' in window && Boolean(window.indexedDB);
            } catch {
                hasIndexedDB = false;
            }

            const supports: FeatureSupport = {
                webGL: graphics?.webGL ?? false,
                webGL2: graphics?.webGL2 ?? false,
                webWorkers: typeof window.Worker !== 'undefined',
                localStorage: checkStorageAvailable('localStorage'),
                sessionStorage: checkStorageAvailable('sessionStorage'),
                geolocation: 'geolocation' in navigator,
                webSockets: 'WebSocket' in window,
                webRTC: 'RTCPeerConnection' in window,
                touchEvents: 'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0,
                clipboard: typeof navigator.clipboard !== 'undefined',
                webP: (() => {
                    try {
                        const canvas = document.createElement('canvas');
                        if (canvas.getContext && canvas.getContext('2d')) {
                            return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
                        }
                        return false;
                    } catch {
                        return false;
                    }
                })(),
                webAssembly: typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function',
                indexedDB: hasIndexedDB,
                serviceWorker: 'serviceWorker' in navigator,
            };

            setFeatureSupport(supports);
        };

        void detectFeatures();

        return () => {
            isMounted = false;
        };
    }, [isBrowser]);

    return { onlineStatus, languagePreference, deviceFingerprint, featureSupport };
};