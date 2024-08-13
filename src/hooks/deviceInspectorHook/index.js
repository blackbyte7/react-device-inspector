import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import debounce from 'lodash/debounce';
import { logger } from './logger';

const BrowserDeviceInfoContext = createContext(null);

export const useBrowserDeviceInfo = () => {
    const context = useContext(BrowserDeviceInfoContext);
    if (!context) {
        throw new Error('useBrowserDeviceInfo must be used within a BrowserDeviceInfoProvider');
    }
    return context;
};

export const BrowserDeviceInfoProvider = ({ children, options = {} }) => {
    const [browserInfo, setBrowserInfo] = useState(null);
    const [deviceOrientation, setDeviceOrientation] = useState({ alpha: null, beta: null, gamma: null });
    const [deviceType, setDeviceType] = useState(null);
    const [screenInfo, setScreenInfo] = useState({
        width: typeof window !== 'undefined' ? window.innerWidth : null,
        height: typeof window !== 'undefined' ? window.innerHeight : null,
        pixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : null,
    });
    const [onlineStatus, setOnlineStatus] = useState(typeof navigator !== 'undefined' ? navigator.onLine : null);
    const [accessibilityFeatures, setAccessibilityFeatures] = useState({
        highContrast: false,
        reducedMotion: false,
        screenReader: false,
        textSize: null,
        contrastPreference: null,
        colorBlindMode: null,
        invertColors: false,
        reducedTransparency: false,
    });
    const [darkModePreference, setDarkModePreference] = useState(() => {
        if (typeof window !== 'undefined' && window.matchMedia) {
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    });
    const [languagePreference, setLanguagePreference] = useState(typeof navigator !== 'undefined' ? navigator.language : null);
    const [batteryInfo, setBatteryInfo] = useState({ level: null, charging: null });
    const [locationInfo, setLocationInfo] = useState({ latitude: null, longitude: null });
    const [featureSupport, setFeatureSupport] = useState({});
    const [networkInfo, setNetworkInfo] = useState(null);
    const [performanceMetrics, setPerformanceMetrics] = useState(null);
    const [cookieUsage, setCookieUsage] = useState(null);
    const [storageUsage, setStorageUsage] = useState(null);
    const [deviceMotion, setDeviceMotion] = useState({ x: null, y: null, z: null });
    const [deviceFingerprint, setDeviceFingerprint] = useState(null);
    const [colorGamut, setColorGamut] = useState(null);
    const [memoryUsage, setMemoryUsage] = useState(null);
    const [analyticsData, setAnalyticsData] = useState({ pageViews: 0 });
    const [vibrationSupport, setVibrationSupport] = useState(false);
    const [screenOrientation, setScreenOrientation] = useState(null);
    const [pushNotificationSupport, setPushNotificationSupport] = useState(false);
    const [performanceData, setPerformanceData] = useState({});

    const cache = useRef({});
    const throttleTimers = useRef({});

    const getCachedOrFetch = useCallback((key, fetchFn) => {
        if (cache.current[key]) {
            return cache.current[key];
        }
        const value = fetchFn();
        cache.current[key] = value;
        return value;
    }, []);

    const throttle = useCallback((key, fn, delay = 1000) => {
        if (throttleTimers.current[key]) {
            clearTimeout(throttleTimers.current[key]);
        }
        throttleTimers.current[key] = setTimeout(() => {
            fn();
            delete throttleTimers.current[key];
        }, delay);
    }, []);

    const parseBrowserInfo = useCallback(() => {
        if (typeof navigator === 'undefined') return null;

        const userAgent = navigator.userAgent;
        let browserName = 'Unknown';
        let browserVersion = 'Unknown';
        let os = 'Unknown';
        let osVersion = 'Unknown';

        if (userAgent.indexOf("Firefox") > -1) {
            browserName = "Firefox";
            browserVersion = userAgent.match(/Firefox\/([0-9.]+)/)[1];
        } else if (userAgent.indexOf("Opera") > -1 || userAgent.indexOf("OPR") > -1) {
            browserName = "Opera";
            browserVersion = userAgent.match(/(?:Opera|OPR)\/([0-9.]+)/)[1];
        } else if (userAgent.indexOf("Trident") > -1) {
            browserName = "Internet Explorer";
            browserVersion = userAgent.match(/rv:([0-9.]+)/)[1];
        } else if (userAgent.indexOf("Edge") > -1) {
            browserName = "Edge";
            browserVersion = userAgent.match(/Edge\/([0-9.]+)/)[1];
        } else if (userAgent.indexOf("Chrome") > -1) {
            browserName = "Chrome";
            browserVersion = userAgent.match(/Chrome\/([0-9.]+)/)[1];
        } else if (userAgent.indexOf("Safari") > -1) {
            browserName = "Safari";
            browserVersion = userAgent.match(/Version\/([0-9.]+)/)[1];
        }

        if (userAgent.indexOf("Win") > -1) {
            os = "Windows";
            osVersion = userAgent.match(/Windows NT ([0-9.]+)/)[1];
        } else if (userAgent.indexOf("Mac") > -1) {
            os = "MacOS";
            osVersion = userAgent.match(/Mac OS X ([0-9_]+)/)[1].replace(/_/g, '.');
        } else if (userAgent.indexOf("Linux") > -1) {
            os = "Linux";
        } else if (userAgent.indexOf("Android") > -1) {
            os = "Android";
            osVersion = userAgent.match(/Android ([0-9.]+)/)[1];
        } else if (userAgent.indexOf("like Mac") > -1) {
            os = "iOS";
            osVersion = userAgent.match(/OS ([0-9_]+)/)[1].replace(/_/g, '.');
        }

        return { name: browserName, version: browserVersion, os, osVersion };
    }, []);

    const detectDeviceType = useCallback(() => {
        if (typeof navigator === 'undefined') return null;

        const userAgent = navigator.userAgent;
        if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
            return 'mobile';
        } else if (/iPad|Tablet|PlayBook/i.test(userAgent)) {
            return 'tablet';
        } else {
            return 'desktop';
        }
    }, []);

    const handleOnlineStatusChange = useCallback(() => {
        setOnlineStatus(navigator.onLine);
    }, []);

    const handleOrientationChange = useCallback((event) => {
        setDeviceOrientation({
            alpha: event.alpha,
            beta: event.beta,
            gamma: event.gamma,
        });
    }, []);

    const handleResize = useCallback(() => {
        setScreenInfo({
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: window.devicePixelRatio,
        });
    }, []);

    const handleDarkModeChange = useCallback((event) => {
        setDarkModePreference(event.matches);
    }, []);

    const handleLanguageChange = useCallback(() => {
        setLanguagePreference(navigator.language);
    }, []);

    const handleAccessibilityFeaturesChange = useCallback(() => {
        setAccessibilityFeatures((prevFeatures) => ({
            ...prevFeatures,
            highContrast: window.matchMedia('(forced-colors: active)').matches,
            reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            screenReader: 'speechSynthesis' in window && window.speechSynthesis.speaking,
            textSize: window.getComputedStyle(document.documentElement).getPropertyValue('font-size'),
            contrastPreference: window.matchMedia('(prefers-contrast: more)').matches ? 'more' : 'less',
            colorBlindMode: window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
            invertColors: window.matchMedia('(inverted-colors: inverted)').matches,
            reducedTransparency: window.matchMedia('(prefers-reduced-transparency: reduce)').matches,
        }));
    }, []);

    const detectFeatures = useCallback(() => {
        const features = {
            webGL: (() => {
                try {
                    const canvas = document.createElement('canvas');
                    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
                } catch (e) {
                    return false;
                }
            })(),
            webWorkers: !!window.Worker,
            localStorage: (() => {
                try {
                    localStorage.setItem('test', 'test');
                    localStorage.removeItem('test');
                    return true;
                } catch (e) {
                    return false;
                }
            })(),
            sessionStorage: !!window.sessionStorage,
            geolocation: 'geolocation' in navigator,
            webSockets: 'WebSocket' in window,
            webRTC: 'RTCPeerConnection' in window,
            touchEvents: 'ontouchstart' in window,
            clipboard: navigator.clipboard !== undefined,
            webP: (() => {
                const canvas = document.createElement('canvas');
                if (canvas.getContext && canvas.getContext('2d')) {
                    return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
                }
                return false;
            })(),
            webAssembly: typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function',
            indexedDB: 'indexedDB' in window,
            serviceWorker: 'serviceWorker' in navigator,
        };

        const fallbacks = {
            webGL: () => {
                logger.warn('WebGL not supported. Using software rendering fallback.');
                window.softwareRenderer = {
                    render: (scene) => {
                        console.log('Rendering scene using software renderer', scene);
                    }
                };
            },
            localStorage: () => {
                logger.warn('localStorage not supported. Using in-memory storage fallback.');
                window.localStorage = {
                    _data: {},
                    setItem: function(id, val) { return this._data[id] = String(val); },
                    getItem: function(id) { return this._data.hasOwnProperty(id) ? this._data[id] : undefined; },
                    removeItem: function(id) { return delete this._data[id]; },
                    clear: function() { return this._data = {}; }
                };
            },
        };

        Object.entries(features).forEach(([feature, supported]) => {
            if (!supported && fallbacks[feature]) {
                fallbacks[feature]();
            }
        });

        setFeatureSupport(features);
    }, []);

    const getNetworkInfo = useCallback(() => {
        if ('connection' in navigator) {
            const connection = navigator.connection;
            setNetworkInfo({
                effectiveType: connection.effectiveType,
                downlink: connection.downlink,
                rtt: connection.rtt,
                saveData: connection.saveData,
            });
        }
    }, []);

    const measurePerformance = useCallback(() => {
        if ('performance' in window) {
            const perfEntries = performance.getEntriesByType('navigation');
            if (perfEntries.length > 0) {
                const navigationEntry = perfEntries[0];
                setPerformanceMetrics({
                    loadTime: navigationEntry.loadEventEnd - navigationEntry.loadEventStart,
                    domContentLoaded: navigationEntry.domContentLoadedEventEnd - navigationEntry.domContentLoadedEventStart,
                    firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime,
                    firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
                });
            }
        }
    }, []);

    const analyzeCookieUsage = useCallback(() => {
        const cookies = document.cookie.split(';');
        setCookieUsage({
            count: cookies.length,
            size: cookies.reduce((acc, cookie) => acc + cookie.length, 0),
        });
    }, []);

    const analyzeStorageUsage = useCallback(() => {
        const localStorageUsage = JSON.stringify(localStorage).length;
        const sessionStorageUsage = JSON.stringify(sessionStorage).length;
        setStorageUsage({
            localStorage: localStorageUsage,
            sessionStorage: sessionStorageUsage,
        });
    }, []);

    const handleDeviceMotion = useCallback((event) => {
        if (event.accelerationIncludingGravity) {
            setDeviceMotion({
                x: event.accelerationIncludingGravity.x,
                y: event.accelerationIncludingGravity.y,
                z: event.accelerationIncludingGravity.z,
            });
        }
    }, []);

    const generateFingerprint = useCallback(() => {
        const components = [
            navigator.userAgent,
            navigator.language,
            new Date().getTimezoneOffset(),
            !!window.indexedDB,
            !!window.localStorage,
            !!window.openDatabase,
            document.documentElement.clientWidth,
            document.documentElement.clientHeight,
            window.screen.colorDepth
        ];
        const fingerprint = components.join('###');
        setDeviceFingerprint(btoa(fingerprint));
    }, []);

    const detectColorGamut = useCallback(() => {
        if (window.matchMedia('(color-gamut: rec2020)').matches) {
            setColorGamut('rec2020');
        } else if (window.matchMedia('(color-gamut: p3)').matches) {
            setColorGamut('p3');
        } else if (window.matchMedia('(color-gamut: srgb)').matches) {
            setColorGamut('srgb');
        } else {
            setColorGamut('unknown');
        }
    }, []);

    const estimateMemoryUsage = useCallback(() => {
        if ('memory' in performance) {
            setMemoryUsage({
                jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
                totalJSHeapSize: performance.memory.totalJSHeapSize,
                usedJSHeapSize: performance.memory.usedJSHeapSize
            });
        }
    }, []);

    const trackPageView = useCallback(() => {
        setAnalyticsData(prev => ({ ...prev, pageViews: prev.pageViews + 1 }));
    }, []);

    const checkVibrationSupport = useCallback(() => {
        setVibrationSupport('vibrate' in navigator);
    }, []);

    const handleScreenOrientationChange = useCallback(() => {
        setScreenOrientation(window.screen.msOrientation);
    }, []);

    const checkPushNotificationSupport = useCallback(() => {
        setPushNotificationSupport('Notification' in window && 'serviceWorker' in navigator);
    }, []);

    const monitorPerformance = useCallback(() => {
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    setPerformanceData(prev => ({
                        ...prev,
                        [entry.name]: entry.startTime
                    }));
                }
            });
            observer.observe({ entryTypes: ['paint', 'largest-contentful-paint', 'first-input'] });
        }
    }, []);

    useEffect(() => {
        const cachedBrowserInfo = getCachedOrFetch('browserInfo', parseBrowserInfo);
        setBrowserInfo(cachedBrowserInfo);

        const cachedDeviceType = getCachedOrFetch('deviceType', detectDeviceType);
        setDeviceType(cachedDeviceType);

        detectFeatures();
        getNetworkInfo();
        measurePerformance();
        analyzeCookieUsage();
        analyzeStorageUsage();
        generateFingerprint();
        detectColorGamut();
        estimateMemoryUsage();
        trackPageView();
        checkVibrationSupport();
        handleScreenOrientationChange();
        checkPushNotificationSupport();
        monitorPerformance();

        window.addEventListener('online', handleOnlineStatusChange);
        window.addEventListener('offline', handleOnlineStatusChange);
        window.addEventListener('orientationchange', handleScreenOrientationChange);

        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', handleOrientationChange);
        }

        if (window.DeviceMotionEvent) {
            if (DeviceMotionEvent.requestPermission) {
                DeviceMotionEvent.requestPermission()
                    .then(response => {
                        if (response === 'granted') {
                            window.addEventListener('devicemotion', handleDeviceMotion);
                        }
                    })
                    .catch(console.error);
            } else {
                window.addEventListener('devicemotion', handleDeviceMotion);
            }
        }

        if ('connection' in navigator && navigator.connection.addEventListener) {
            navigator.connection.addEventListener('change', getNetworkInfo);
        }

        if (options.batteryInfo && 'getBattery' in navigator) {
            navigator.getBattery().then((battery) => {
                const updateBatteryInfo = () => {
                    setBatteryInfo({
                        level: battery.level,
                        charging: battery.charging,
                    });
                };

                updateBatteryInfo();
                battery.addEventListener('levelchange', updateBatteryInfo);
                battery.addEventListener('chargingchange', updateBatteryInfo);
            });
        }

        if (options.locationInfo && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocationInfo({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                    });
                },
                (error) => {
                    logger.error('Error getting location:', error);
                }
            );
        }

        return () => {
            window.removeEventListener('online', handleOnlineStatusChange);
            window.removeEventListener('offline', handleOnlineStatusChange);
            window.removeEventListener('deviceorientation', handleOrientationChange);
            window.removeEventListener('devicemotion', handleDeviceMotion);
            window.removeEventListener('orientationchange', handleScreenOrientationChange);
            if ('connection' in navigator && navigator.connection.removeEventListener) {
                navigator.connection.removeEventListener('change', getNetworkInfo);
            }
        };
    }, [options.batteryInfo, options.locationInfo, parseBrowserInfo, detectDeviceType, handleOnlineStatusChange, handleOrientationChange, detectFeatures, getCachedOrFetch, getNetworkInfo, measurePerformance, analyzeCookieUsage, analyzeStorageUsage, handleDeviceMotion, generateFingerprint, detectColorGamut, estimateMemoryUsage, trackPageView, checkVibrationSupport, handleScreenOrientationChange, checkPushNotificationSupport, monitorPerformance]);

    useLayoutEffect(() => {
        const debouncedResize = debounce(handleResize, 200);
        window.addEventListener('resize', debouncedResize);

        const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        if (darkModeMediaQuery.addListener) {
            darkModeMediaQuery.addListener(handleDarkModeChange);
        } else if (darkModeMediaQuery.addEventListener) {
            darkModeMediaQuery.addEventListener('change', handleDarkModeChange);
        }

        window.addEventListener('languagechange', handleLanguageChange);

        handleAccessibilityFeaturesChange();
        window.addEventListener('resize', handleAccessibilityFeaturesChange);

        return () => {
            window.removeEventListener('resize', debouncedResize);
            if (darkModeMediaQuery.removeListener) {
                darkModeMediaQuery.removeListener(handleDarkModeChange);
            } else if (darkModeMediaQuery.removeEventListener) {
                darkModeMediaQuery.removeEventListener('change', handleDarkModeChange);
            }
            window.removeEventListener('languagechange', handleLanguageChange);
            window.removeEventListener('resize', handleAccessibilityFeaturesChange);
        };
    }, [handleResize, handleDarkModeChange, handleLanguageChange, handleAccessibilityFeaturesChange]);

    const memoizedValue = useMemo(() => ({
        browserInfo,
        deviceOrientation,
        deviceType,
        screenInfo,
        onlineStatus,
        accessibilityFeatures,
        darkModePreference,
        languagePreference,
        batteryInfo,
        locationInfo,
        featureSupport,
        networkInfo,
        performanceMetrics,
        cookieUsage,
        storageUsage,
        deviceMotion,
        deviceFingerprint,
        colorGamut,
        memoryUsage,
        analyticsData,
        vibrationSupport,
        screenOrientation,
        pushNotificationSupport,
        performanceData,
    }), [
        browserInfo,
        deviceOrientation,
        deviceType,
        screenInfo,
        onlineStatus,
        accessibilityFeatures,
        darkModePreference,
        languagePreference,
        batteryInfo,
        locationInfo,
        featureSupport,
        networkInfo,
        performanceMetrics,
        cookieUsage,
        storageUsage,
        deviceMotion,
        deviceFingerprint,
        colorGamut,
        memoryUsage,
        analyticsData,
        vibrationSupport,
        screenOrientation,
        pushNotificationSupport,
        performanceData,
    ]);

    return (
        <BrowserDeviceInfoContext.Provider value={memoizedValue}>
            {children}
        </BrowserDeviceInfoContext.Provider>
    );
};

BrowserDeviceInfoProvider.propTypes = {
    children: PropTypes.node.isRequired,
    options: PropTypes.shape({
        batteryInfo: PropTypes.bool,
        locationInfo: PropTypes.bool,
    }),
};

BrowserDeviceInfoProvider.defaultProps = {
    options: {},
};