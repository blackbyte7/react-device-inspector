import { useEffect, useState, useCallback } from 'react';
import { logger } from '../utils/logger';
import type { AnalyticsData, CookieUsage, MemoryUsage, NetworkInfo, PerformanceMetrics, StorageUsage } from '../types';

const calculateStorageByteSize = (storage: Storage): number => {
    let size = 0;
    for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key !== null) {
            const val = storage.getItem(key) ?? '';
            size += key.length + val.length;
        }
    }
    return size;
};

export const useNetworkAndPerformance = () => {
    const isBrowser = typeof window !== 'undefined';

    const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
    const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
    const [performanceData, setPerformanceData] = useState<Record<string, number>>({});
    const [memoryUsage, setMemoryUsage] = useState<MemoryUsage | null>(null);
    const [storageUsage, setStorageUsage] = useState<StorageUsage | null>(null);
    const [cookieUsage, setCookieUsage] = useState<CookieUsage | null>(null);
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({ pageViews: 1 });

    const trackPageView = useCallback(() => {
        setAnalyticsData(prev => ({ ...prev, pageViews: prev.pageViews + 1 }));
    }, []);

    useEffect(() => {
        if (!isBrowser) return;
        let loadTimerId: number | undefined;

        // 1. Network Info Detection
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const nav = navigator as any;
        const connection = nav.connection || nav.mozConnection || nav.webkitConnection;

        const updateNetworkInfo = () => {
            if (connection) {
                setNetworkInfo({
                    effectiveType: connection.effectiveType,
                    downlink: connection.downlink,
                    rtt: connection.rtt,
                    saveData: connection.saveData,
                    type: connection.type,
                    downlinkMax: connection.downlinkMax,
                });
            }
        };

        updateNetworkInfo();

        if (connection && typeof connection.addEventListener === 'function') {
            connection.addEventListener('change', updateNetworkInfo);
        }

        // 2. Memory Info Detection
        const updateMemory = () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const perf = performance as any;
            if (perf && perf.memory) {
                setMemoryUsage({
                    jsHeapSizeLimit: perf.memory.jsHeapSizeLimit,
                    totalJSHeapSize: perf.memory.totalJSHeapSize,
                    usedJSHeapSize: perf.memory.usedJSHeapSize,
                });
            }
        };
        updateMemory();

        // 3. Storage & Cookies Detection
        const analyzeStorageAndCookies = () => {
            try {
                setStorageUsage({
                    localStorage: calculateStorageByteSize(window.localStorage),
                    sessionStorage: calculateStorageByteSize(window.sessionStorage),
                });
            } catch (error) {
                logger.debug('Storage access restricted', error);
            }

            try {
                const rawCookies = document.cookie ? document.cookie.trim() : '';
                const cookies = rawCookies ? rawCookies.split(';') : [];
                setCookieUsage({
                    count: cookies.length,
                    size: cookies.reduce((acc, cookie) => acc + cookie.trim().length, 0),
                });
            } catch (error) {
                logger.debug('Cookie access restricted', error);
            }
        };
        analyzeStorageAndCookies();

        // 4. Navigation Timing & Performance Metrics
        const measurePerformance = () => {
            try {
                if (typeof performance.getEntriesByType !== 'function') return;
                const navEntries = performance.getEntriesByType('navigation');
                const paintEntries = performance.getEntriesByType('paint');

                if (navEntries.length > 0) {
                    const navEntry = navEntries[0] as PerformanceNavigationTiming;
                    const firstPaint = paintEntries.find(e => e.name === 'first-paint')?.startTime;
                    const firstContentfulPaint = paintEntries.find(e => e.name === 'first-contentful-paint')?.startTime;

                    const loadTime =
                        navEntry.loadEventEnd > 0 && navEntry.loadEventEnd >= navEntry.loadEventStart
                            ? navEntry.loadEventEnd - navEntry.loadEventStart
                            : undefined;

                    const domContentLoaded =
                        navEntry.domContentLoadedEventEnd > 0 &&
                        navEntry.domContentLoadedEventEnd >= navEntry.domContentLoadedEventStart
                            ? navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart
                            : undefined;

                    setPerformanceMetrics({
                        loadTime,
                        domContentLoaded,
                        firstPaint,
                        firstContentfulPaint,
                        ttfb: Math.max(0, navEntry.responseStart - navEntry.requestStart),
                        domInteractive: Math.max(0, navEntry.domInteractive - navEntry.startTime),
                        domComplete: navEntry.domComplete > 0 ? Math.max(0, navEntry.domComplete - navEntry.startTime) : undefined,
                    });
                }
            } catch (error) {
                logger.warn('Error measuring performance metrics', error);
            }
        };

        const handleWindowLoad = () => {
            // Defer by 0ms so loadEventEnd is finalized after the load event completes
            loadTimerId = window.setTimeout(measurePerformance, 0);
        };

        if (document.readyState === 'complete') {
            handleWindowLoad();
        } else {
            window.addEventListener('load', handleWindowLoad);
        }

        // 5. Async Performance Observer (LCP, FID, Paint)
        const observers: PerformanceObserver[] = [];
        if ('PerformanceObserver' in window) {
            const typesToObserve = ['paint', 'largest-contentful-paint', 'first-input'];

            for (const entryType of typesToObserve) {
                try {
                    const observer = new PerformanceObserver((list) => {
                        const newEntries: Record<string, number> = {};
                        for (const entry of list.getEntries()) {
                            const key = entry.name || entry.entryType;
                            newEntries[key] = entry.startTime;
                        }
                        setPerformanceData(prev => ({ ...prev, ...newEntries }));
                    });

                    observer.observe({ type: entryType, buffered: true });
                    observers.push(observer);
                } catch (error) {
                    logger.debug(`PerformanceObserver unsupported for ${entryType}`, error);
                }
            }
        }

        return () => {
            if (connection && typeof connection.removeEventListener === 'function') {
                connection.removeEventListener('change', updateNetworkInfo);
            }
            if (loadTimerId !== undefined) {
                clearTimeout(loadTimerId);
            }
            window.removeEventListener('load', handleWindowLoad);
            observers.forEach(obs => obs.disconnect());
        };
    }, [isBrowser]);

    return {
        networkInfo,
        performanceMetrics,
        performanceData,
        memoryUsage,
        storageUsage,
        cookieUsage,
        analyticsData,
        trackPageView,
    };
};