import { useEffect, useState, useCallback } from 'react';
import { logger } from '../utils/logger';
import type { AnalyticsData, CookieUsage, MemoryUsage, NetworkInfo, PerformanceMetrics, StorageUsage } from '../types';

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

        // 1. Network Info Detection
        const updateNetworkInfo = () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const nav = navigator as any;
            const connection = nav.connection || nav.mozConnection || nav.webkitConnection;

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

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const connection = (navigator as any).connection;
        if (connection) {
            connection.addEventListener('change', updateNetworkInfo);
        }

        // 2. Memory Info Detection
        const updateMemory = () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const perf = performance as any;
            if (perf.memory) {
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
                    localStorage: JSON.stringify(localStorage).length,
                    sessionStorage: JSON.stringify(sessionStorage).length,
                });
            } catch (error) {
                logger.debug('Storage access restricted', error);
            }

            try {
                const cookies = document.cookie ? document.cookie.split(';') : [];
                setCookieUsage({
                    count: cookies.length,
                    size: cookies.reduce((acc, cookie) => acc + cookie.length, 0),
                });
            } catch (error) {
                logger.debug('Cookie access restricted', error);
            }
        };
        analyzeStorageAndCookies();

        // 4. Navigation Timing & Performance Metrics
        const measurePerformance = () => {
            try {
                const navEntries = performance.getEntriesByType('navigation');
                const paintEntries = performance.getEntriesByType('paint');

                if (navEntries.length > 0) {
                    const nav = navEntries[0] as PerformanceNavigationTiming;
                    const firstPaint = paintEntries.find(e => e.name === 'first-paint')?.startTime;
                    const firstContentfulPaint = paintEntries.find(e => e.name === 'first-contentful-paint')?.startTime;

                    setPerformanceMetrics({
                        loadTime: nav.loadEventEnd - nav.loadEventStart,
                        domContentLoaded: nav.domContentLoadedEventEnd - nav.domContentLoadedEventStart,
                        firstPaint,
                        firstContentfulPaint,
                        ttfb: nav.responseStart - nav.requestStart,
                        domInteractive: nav.domInteractive - nav.startTime,
                        domComplete: nav.domComplete - nav.startTime,
                    });
                }
            } catch (error) {
                logger.warn('Error measuring performance metrics', error);
            }
        };

        if (document.readyState === 'complete') {
            measurePerformance();
        } else {
            window.addEventListener('load', measurePerformance);
        }

        // 5. Async Performance Observer (LCP, FID, etc.)
        let observer: PerformanceObserver | null = null;
        if ('PerformanceObserver' in window) {
            try {
                observer = new PerformanceObserver((list) => {
                    const newEntries: Record<string, number> = {};
                    for (const entry of list.getEntries()) {
                        newEntries[entry.name] = entry.startTime;
                    }
                    setPerformanceData(prev => ({ ...prev, ...newEntries }));
                });

                observer.observe({ entryTypes: ['paint', 'largest-contentful-paint', 'first-input'] });
            } catch (error) {
                logger.debug('PerformanceObserver unsupported for certain entry types', error);
            }
        }

        return () => {
            if (connection) connection.removeEventListener('change', updateNetworkInfo);
            window.removeEventListener('load', measurePerformance);
            if (observer) observer.disconnect();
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