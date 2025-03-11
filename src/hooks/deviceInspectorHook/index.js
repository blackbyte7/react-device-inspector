/**
 * @fileoverview A React hook and context provider for inspecting device and browser information.
 * @module react-device-inspector
 */

import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import debounce from 'lodash/debounce';
import { logger } from './logger';


/**
 * Context for providing browser and device information.
 * @type {React.Context<object | null>}
 */
const BrowserDeviceInfoContext = createContext(null);

/**
 * Custom hook to access browser and device information.
 * @returns {object} An object containing browser and device information.
 * @throws {Error} If used outside a BrowserDeviceInfoProvider.
 * @example
 * const { browserInfo, deviceType } = useBrowserDeviceInfo();
 */
export const useBrowserDeviceInfo = () => {
    const context = useContext(BrowserDeviceInfoContext);
    if (!context) {
        throw new Error('useBrowserDeviceInfo must be used within a BrowserDeviceInfoProvider');
    }
    return context;
};

/**
 * Props for the BrowserDeviceInfoProvider component.
 * @typedef {object} BrowserDeviceInfoProviderProps
 * @property {React.ReactNode} children - The React children to render.
 * @property {object} [options] - Configuration options.
 * @property {boolean} [options.batteryInfo=false] - Whether to retrieve battery information.
 * @property {boolean} [options.locationInfo=false] - Whether to retrieve location information.
 */

/**
 * Provides browser and device information to its children via context.
 * @param {BrowserDeviceInfoProviderProps} props - The component props.
 * @returns {React.ReactElement} The BrowserDeviceInfoProvider component.
 * @example
 * <BrowserDeviceInfoProvider options={{ batteryInfo: true, locationInfo: true }}>
 *   <App />
 * </BrowserDeviceInfoProvider>
 */
export const BrowserDeviceInfoProvider = ({ children, options = {} }) => {
    // Base states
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
    const [deviceMotion, setDeviceMotion] = useState({
        x: null,
        y: null,
        z: null,
        interval: null,
        acceleration: null,
        rotationRate: null
    });
    const [deviceFingerprint, setDeviceFingerprint] = useState(null);
    const [colorGamut, setColorGamut] = useState(null);
    const [memoryUsage, setMemoryUsage] = useState(null);
    const [analyticsData, setAnalyticsData] = useState({ pageViews: 0 });
    const [vibrationSupport, setVibrationSupport] = useState(false);
    const [screenOrientation, setScreenOrientation] = useState(null);
    const [pushNotificationSupport, setPushNotificationSupport] = useState(false);
    const [performanceData, setPerformanceData] = useState({});

    // Restored states
    const [hardwareCapabilities, setHardwareCapabilities] = useState({
        camera: 'unknown',
        microphone: 'unknown',
        speaker: 'unknown',
        bluetooth: 'unknown',
        usb: 'unknown',
        nfc: 'unknown',
    });
    const [mediaCapabilities, setMediaCapabilities] = useState({
        videoCodecs: [],
        audioCodecs: [],
    });
    const [graphicsInfo, setGraphicsInfo] = useState({
        renderer: null,
        vendor: null,
        webGLVersion: null,
        maxTextureSize: null,
    });
    const [fontAvailability, setFontAvailability] = useState({
        standard: [],
        system: [],
        web: [],
    });

    const cache = useRef({});
    const throttleTimers = useRef({});

    /**
     * Retrieves a value from the cache or fetches it using the provided function.
     * @param {string} key - The cache key.
     * @param {() => Promise<any>} fetchFn - The function to fetch the value if not in the cache.
     * @returns {Promise<any>} The cached or fetched value.
     * @async
     */
    const getCachedOrFetch = useCallback(async (key, fetchFn) => {
        if (cache.current[key]) {
            return cache.current[key];
        }
        try {
            const value = await fetchFn();
            cache.current[key] = value;
            return value;
        } catch (error) {
            logger.error(`Error fetching ${key}:`, error);
            return null;
        }
    }, []);

    /**
     * Throttles a function call.
     * @param {string} key - A unique key for the throttled function.
     * @param {() => void} fn - The function to throttle.
     * @param {number} [delay=1000] - The throttle delay in milliseconds.
     */
    const throttle = useCallback((key, fn, delay = 1000) => {
        if (throttleTimers.current[key]) {
            clearTimeout(throttleTimers.current[key]);
        }
        throttleTimers.current[key] = setTimeout(() => {
            fn();
            delete throttleTimers.current[key];
        }, delay);
    }, []);

    /**
     * Parses browser information from the user agent string.
     * @returns {object | null} An object containing browser information, or null if not available.
     */
    const parseBrowserInfo = useCallback(() => {
        if (typeof navigator === 'undefined') return null;

        try {
            const userAgent = navigator.userAgent;
            let browserName = 'Unknown';
            let browserVersion = 'Unknown';
            let os = 'Unknown';
            let osVersion = 'Unknown';
            let engine = 'Unknown';

            // Check for browser engine
            if (userAgent.indexOf("Gecko/") > -1) {
                engine = "Gecko";
            } else if (userAgent.indexOf("WebKit/") > -1) {
                engine = "WebKit";
            } else if (userAgent.indexOf("Trident/") > -1) {
                engine = "Trident";
            } else if (userAgent.indexOf("Chrome/") > -1 && parseInt(userAgent.match(/Chrome\/([0-9]+)/)[1], 10) >= 28) {
                engine = "Blink";
            }

            // Check for browser name and version
            if (userAgent.indexOf("Firefox") > -1) {
                browserName = "Firefox";
                const match = userAgent.match(/Firefox\/([0-9.]+)/);
                if (match) browserVersion = match[1];
            } else if (userAgent.indexOf("Opera") > -1 || userAgent.indexOf("OPR") > -1) {
                browserName = "Opera";
                const match = userAgent.match(/(?:Opera|OPR)\/([0-9.]+)/);
                if (match) browserVersion = match[1];
            } else if (userAgent.indexOf("Edg") > -1) {
                browserName = "Edge";
                const match = userAgent.match(/Edg\/([0-9.]+)/);
                if (match) browserVersion = match[1];
            } else if (userAgent.indexOf("Chrome") > -1) {
                browserName = "Chrome";
                const match = userAgent.match(/Chrome\/([0-9.]+)/);
                if (match) browserVersion = match[1];
            } else if (userAgent.indexOf("Safari") > -1) {
                browserName = "Safari";
                const match = userAgent.match(/Version\/([0-9.]+)/);
                if (match) browserVersion = match[1];
            } else if (userAgent.indexOf("Trident") > -1 || userAgent.indexOf("MSIE") > -1) {
                browserName = "Internet Explorer";
                const match = userAgent.match(/(?:MSIE |rv:)([0-9.]+)/);
                if (match) browserVersion = match[1];
            }

            // Check for OS name and version
            if (userAgent.indexOf("Win") > -1) {
                os = "Windows";
                if (userAgent.indexOf("Windows NT 10.0") > -1) osVersion = "10";
                else if (userAgent.indexOf("Windows NT 6.3") > -1) osVersion = "8.1";
                else if (userAgent.indexOf("Windows NT 6.2") > -1) osVersion = "8";
                else if (userAgent.indexOf("Windows NT 6.1") > -1) osVersion = "7";
                else if (userAgent.indexOf("Windows NT 6.0") > -1) osVersion = "Vista";
                else if (userAgent.indexOf("Windows NT 5.1") > -1) osVersion = "XP";
                else {
                    const match = userAgent.match(/Windows NT ([0-9.]+)/);
                    if (match) osVersion = match[1];
                }
            } else if (userAgent.indexOf("Mac") > -1) {
                os = "MacOS";
                const match = userAgent.match(/Mac OS X ([0-9_]+)/);
                if (match) osVersion = match[1].replace(/_/g, '.');
            } else if (userAgent.indexOf("Android") > -1) {
                os = "Android";
                const match = userAgent.match(/Android ([0-9.]+)/);
                if (match) osVersion = match[1];
            } else if (userAgent.indexOf("like Mac") > -1) {
                os = "iOS";
                const match = userAgent.match(/OS ([0-9_]+)/);
                if (match) osVersion = match[1].replace(/_/g, '.');
            } else if (userAgent.indexOf("Linux") > -1) {
                os = "Linux";
            }

            return {
                name: browserName,
                version: browserVersion,
                os,
                osVersion,
                engine,
                language: navigator.language,
                cookieEnabled: navigator.cookieEnabled,
                doNotTrack: navigator.doNotTrack === "1" || navigator.doNotTrack === "yes",
                vendor: navigator.vendor || "Unknown",
            };
        } catch (error) {
            logger.error('Error parsing browser info:', error);
            return {
                name: 'Unknown',
                version: 'Unknown',
                os: 'Unknown',
                osVersion: 'Unknown',
                engine: 'Unknown'
            };
        }
    }, []);

    /**
     * Detects the device type (mobile, tablet, or desktop).
     * @returns {string | null} The device type, or null if not available.
     */
    const detectDeviceType = useCallback(() => {
        if (typeof navigator === 'undefined') return null;

        try {
            const userAgent = navigator.userAgent;
            if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
                if (/tablet|iPad/i.test(userAgent) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 2)) {
                    return 'tablet';
                }
                return 'mobile';
            } else {
                return 'desktop';
            }
        } catch (error) {
            logger.error('Error detecting device type:', error);
            return 'unknown';
        }
    }, []);

    /**
     * Handles changes to the online/offline status.
     */
    const handleOnlineStatusChange = useCallback(() => {
        setOnlineStatus(navigator.onLine);
    }, []);

    /**
     * Handles device orientation changes.
     * @param {DeviceOrientationEvent} event - The device orientation event.
     */
    const handleOrientationChange = useCallback((event) => {
        throttle('orientation', () => {
            setDeviceOrientation({
                alpha: event.alpha,
                beta: event.beta,
                gamma: event.gamma,
            });
        }, 100);
    }, [throttle]);

    /**
     * Handles window resize events.
     */
    const handleResize = useCallback(() => {
        setScreenInfo({
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: window.devicePixelRatio,
        });
    }, []);

    /**
     * Handles changes to the dark mode preference.
     * @param {MediaQueryListEvent} event - The media query list event.
     */
    const handleDarkModeChange = useCallback((event) => {
        setDarkModePreference(event.matches);
    }, []);

    /**
     * Handles changes to the language preference.
     */
    const handleLanguageChange = useCallback(() => {
        setLanguagePreference(navigator.language);
    }, []);

    /**
     * Handles changes to accessibility features.
     */
    const handleAccessibilityFeaturesChange = useCallback(() => {
        try {
            setAccessibilityFeatures({
                highContrast: window.matchMedia('(forced-colors: active)').matches,
                reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
                screenReader: 'speechSynthesis' in window && window.speechSynthesis.speaking,
                textSize: window.getComputedStyle(document.documentElement).getPropertyValue('font-size'),
                contrastPreference: window.matchMedia('(prefers-contrast: more)').matches ? 'more' : 'less',
                colorBlindMode: window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
                invertColors: window.matchMedia('(inverted-colors: inverted)').matches,
                reducedTransparency: window.matchMedia('(prefers-reduced-transparency: reduce)').matches,
            });
        } catch (error) {
            logger.error('Error detecting accessibility features:', error);
        }
    }, []);

    /**
     * Detects support for various browser features.
     */
    const detectFeatures = useCallback(() => {
        try {
            const features = {
                webGL: (() => {
                    try {
                        const canvas = document.createElement('canvas');
                        return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
                    } catch (e) {
                        return false;
                    }
                })(),
                webGL2: (() => {
                    try {
                        const canvas = document.createElement('canvas');
                        return !!(window.WebGL2RenderingContext && canvas.getContext('webgl2'));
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
        } catch (error) {
            logger.error('Error detecting features:', error);
        }
    }, []);

    /**
     * Retrieves network information.
     */
    const getNetworkInfo = useCallback(() => {
        try {
            if ('connection' in navigator) {
                const connection = navigator.connection;
                setNetworkInfo({
                    effectiveType: connection.effectiveType,
                    downlink: connection.downlink,
                    rtt: connection.rtt,
                    saveData: connection.saveData,
                    type: connection.type,
                    downlinkMax: connection.downlinkMax,
                });
            }
        } catch (error) {
            logger.error('Error getting network info:', error);
        }
    }, []);

    /**
     * Measures performance metrics.
     */
    const measurePerformance = useCallback(() => {
        try {
            if ('performance' in window) {
                const perfEntries = performance.getEntriesByType('navigation');
                if (perfEntries.length > 0) {
                    const navigationEntry = perfEntries[0];

                    const paintEntries = performance.getEntriesByType('paint');
                    const firstPaint = paintEntries.find(entry => entry.name === 'first-paint')?.startTime;
                    const firstContentfulPaint = paintEntries.find(entry => entry.name === 'first-contentful-paint')?.startTime;

                    setPerformanceMetrics({
                        loadTime: navigationEntry.loadEventEnd - navigationEntry.loadEventStart,
                        domContentLoaded: navigationEntry.domContentLoadedEventEnd - navigationEntry.domContentLoadedEventStart,
                        firstPaint: firstPaint,
                        firstContentfulPaint: firstContentfulPaint,
                        ttfb: navigationEntry.responseStart - navigationEntry.requestStart,
                        domInteractive: navigationEntry.domInteractive - navigationEntry.startTime,
                        domComplete: navigationEntry.domComplete - navigationEntry.startTime,
                    });
                }
            }
        } catch (error) {
            logger.error('Error measuring performance:', error);
        }
    }, []);

    /**
     * Analyzes cookie usage.
     */
    const analyzeCookieUsage = useCallback(() => {
        try {
            const cookies = document.cookie.split(';');
            setCookieUsage({
                count: cookies.length,
                size: cookies.reduce((acc, cookie) => acc + cookie.length, 0),
            });
        } catch (error) {
            logger.error('Error analyzing cookie usage:', error);
        }
    }, []);

    /**
     * Analyzes storage usage (localStorage and sessionStorage).
     */
    const analyzeStorageUsage = useCallback(() => {
        try {
            const localStorageUsage = JSON.stringify(localStorage).length;
            const sessionStorageUsage = JSON.stringify(sessionStorage).length;
            setStorageUsage({
                localStorage: localStorageUsage,
                sessionStorage: sessionStorageUsage,
            });
        } catch (error) {
            logger.error('Error analyzing storage usage:', error);
        }
    }, []);

    /**
     * Handles device motion events.
     * @param {DeviceMotionEvent} event - The device motion event.
     */
    const handleDeviceMotion = useCallback((event) => {
        try {
            if (event.accelerationIncludingGravity) {
                throttle('deviceMotion', () => {
                    setDeviceMotion({
                        x: event.accelerationIncludingGravity.x,
                        y: event.accelerationIncludingGravity.y,
                        z: event.accelerationIncludingGravity.z,
                        interval: event.interval,
                        acceleration: event.acceleration ? {
                            x: event.acceleration.x,
                            y: event.acceleration.y,
                            z: event.acceleration.z,
                        } : null,
                        rotationRate: event.rotationRate ? {
                            alpha: event.rotationRate.alpha,
                            beta: event.rotationRate.beta,
                            gamma: event.rotationRate.gamma,
                        } : null,
                    });
                }, 100);
            }
        } catch (error) {
            logger.error('Error handling device motion:', error);
        }
    }, [throttle]);

    /**
     * Generates a device fingerprint based on available browser information.
     */
    const generateFingerprint = useCallback(() => {
        try {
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
        } catch (error) {
            logger.error('Error generating fingerprint:', error);
        }
    }, []);

    /**
     * Detects the supported color gamut.
     */
    const detectColorGamut = useCallback(() => {
        try {
            if (window.matchMedia('(color-gamut: rec2020)').matches) {
                setColorGamut('rec2020');
            } else if (window.matchMedia('(color-gamut: p3)').matches) {
                setColorGamut('p3');
            } else if (window.matchMedia('(color-gamut: srgb)').matches) {
                setColorGamut('srgb');
            } else {
                setColorGamut('unknown');
            }
        } catch (error) {
            logger.error('Error detecting color gamut:', error);
        }
    }, []);

    /**
     * Estimates memory usage.
     */
    const estimateMemoryUsage = useCallback(() => {
        try {
            if ('memory' in performance) {
                setMemoryUsage({
                    jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
                    totalJSHeapSize: performance.memory.totalJSHeapSize,
                    usedJSHeapSize: performance.memory.usedJSHeapSize
                });
            }
        } catch (error) {
            logger.error('Error estimating memory usage:', error);
        }
    }, []);

    /**
     * Tracks page views (basic analytics).
     */
    const trackPageView = useCallback(() => {
        setAnalyticsData(prev => ({ ...prev, pageViews: prev.pageViews + 1 }));
    }, []);

    /**
     * Checks for vibration API support.
     */
    const checkVibrationSupport = useCallback(() => {
        try {
            setVibrationSupport('vibrate' in navigator);
        } catch (error) {
            logger.error('Error checking vibration support:', error);
        }
    }, []);

    /**
     * Handles screen orientation changes.
     */
    const handleScreenOrientationChange = useCallback(() => {
        try {
            let orientationValue;

            if (window.screen && window.screen.orientation) {
                // New standard API
                orientationValue = window.screen.orientation.type;
            } else if (window.orientation !== undefined) {
                // Deprecated API with fallback to window.orientation
                const angle = window.orientation;
                if (angle === 0 || angle === 180) {
                    orientationValue = 'portrait';
                } else if (angle === 90 || angle === -90) {
                    orientationValue = 'landscape';
                }
            } else {
                // Fallback to media query
                orientationValue = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
            }

            setScreenOrientation(orientationValue);
        } catch (error) {
            logger.error('Error handling screen orientation change:', error);
        }
    }, []);

    /**
     * Checks for push notification support.
     */
    const checkPushNotificationSupport = useCallback(() => {
        try {
            setPushNotificationSupport('Notification' in window && 'serviceWorker' in navigator);
        } catch (error) {
            logger.error('Error checking push notification support:', error);
        }
    }, []);

    /**
     * Monitors performance using the PerformanceObserver API.
     */
    const monitorPerformance = useCallback(() => {
        try {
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
                return () => observer.disconnect();
            }
        } catch (error) {
            logger.error('Error monitoring performance:', error);
        }
    }, []);

    /**
     * Detects hardware capabilities (camera, microphone, speaker, Bluetooth, USB, NFC).
     * @async
     */
    const detectHardwareCapabilities = useCallback(async () => {
        try {
            let cameraStatus = 'unknown';
            let microphoneStatus = 'unknown';
            let speakerStatus = 'unknown';

            if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
                try {
                    const devices = await navigator.mediaDevices.enumerateDevices();

                    const hasCamera = devices.some(device => device.kind === 'videoinput');
                    const hasMicrophone = devices.some(device => device.kind === 'audioinput');
                    const hasSpeaker = devices.some(device => device.kind === 'audiooutput');

                    cameraStatus = hasCamera ? 'available' : 'not-detected';
                    microphoneStatus = hasMicrophone ? 'available' : 'not-detected';
                    speakerStatus = hasSpeaker ? 'available' : 'not-detected';
                } catch (err) {
                    logger.warn('Error enumerating devices:', err);
                    cameraStatus = 'error';
                    microphoneStatus = 'error';
                    speakerStatus = 'error';
                }
            } else {
                cameraStatus = 'api-not-supported';
                microphoneStatus = 'api-not-supported';
                speakerStatus = 'api-not-supported';
            }

            // Check for Bluetooth, USB, and NFC
            const bluetoothStatus = navigator.bluetooth ? 'api-supported' : 'api-not-supported';
            const usbStatus = navigator.usb ? 'api-supported' : 'api-not-supported';
            const nfcStatus = navigator.nfc ? 'api-supported' : 'api-not-supported';

            setHardwareCapabilities({
                camera: cameraStatus,
                microphone: microphoneStatus,
                speaker: speakerStatus,
                bluetooth: bluetoothStatus,
                usb: usbStatus,
                nfc: nfcStatus,
            });
        } catch (error) {
            logger.error('Error detecting hardware capabilities:', error);
            setHardwareCapabilities({
                camera: 'error',
                microphone: 'error',
                speaker: 'error',
                bluetooth: 'error',
                usb: 'error',
                nfc: 'error',
            });
        }
    }, []);

    /**
     * Detects supported media capabilities (video and audio codecs).
     * @async
     */
    const detectMediaCapabilities = useCallback(async () => {
        try {
            const videoCodecs = [];
            const audioCodecs = [];

            // Common video codecs to test
            const videoTypes = [
                { codec: 'h264', type: 'video/mp4; codecs="avc1.42E01E"' },
                { codec: 'h265', type: 'video/mp4; codecs="hev1.1.6.L93.B0"' },
                { codec: 'vp8', type: 'video/webm; codecs="vp8"' },
                { codec: 'vp9', type: 'video/webm; codecs="vp9"' },
                { codec: 'av1', type: 'video/mp4; codecs="av01.0.05M.08"' },
            ];

            // Common audio codecs to test
            const audioTypes = [
                { codec: 'aac', type: 'audio/mp4; codecs="mp4a.40.2"' },
                { codec: 'opus', type: 'audio/ogg; codecs="opus"' },
                { codec: 'vorbis', type: 'audio/ogg; codecs="vorbis"' },
                { codec: 'mp3', type: 'audio/mpeg' },
                { codec: 'flac', type: 'audio/flac' },
            ];

            // Test video codecs
            if (document.createElement('video').canPlayType) {
                const videoElement = document.createElement('video');

                for (const video of videoTypes) {
                    const canPlay = videoElement.canPlayType(video.type);
                    if (canPlay) {
                        videoCodecs.push({
                            codec: video.codec,
                            support: canPlay === 'probably' ? 'full' : 'partial'
                        });
                    }
                }
            }

            // Test audio codecs
            if (document.createElement('audio').canPlayType) {
                const audioElement = document.createElement('audio');

                for (const audio of audioTypes) {
                    const canPlay = audioElement.canPlayType(audio.type);
                    if (canPlay) {
                        audioCodecs.push({
                            codec: audio.codec,
                            support: canPlay === 'probably' ? 'full' : 'partial'
                        });
                    }
                }
            }

            setMediaCapabilities({
                videoCodecs,
                audioCodecs,
            });
        } catch (error) {
            logger.error('Error detecting media capabilities:', error);
            setMediaCapabilities({
                videoCodecs: [],
                audioCodecs: [],
            });
        }
    }, []);

    /**
     * Detects graphics information (renderer, vendor, WebGL version, max texture size).
     */
    const detectGraphicsInfo = useCallback(() => {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

            if (!gl) {
                setGraphicsInfo({
                    renderer: null,
                    vendor: null,
                    webGLVersion: null,
                    maxTextureSize: null,
                });
                return;
            }

            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            let renderer = 'Unknown';
            let vendor = 'Unknown';

            if (debugInfo) {
                try {
                    renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
                    vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
                } catch (e) {
                    logger.warn('Error getting renderer info:', e);
                }
            }

            // Get WebGL version
            let webGLVersion = '1.0';
            if (document.createElement('canvas').getContext('webgl2')) {
                webGLVersion = '2.0';
            }

            // Get maximum texture size
            const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);

            setGraphicsInfo({
                renderer,
                vendor,
                webGLVersion,
                maxTextureSize,
            });
        } catch (error) {
            logger.error('Error detecting graphics info:', error);
            setGraphicsInfo({
                renderer: null,
                vendor: null,
                webGLVersion: null,
                maxTextureSize: null,
            });
        }
    }, []);

    /**
     * Detects the availability of various fonts.
     */
    const detectFontAvailability = useCallback(() => {
        try {
            // Use font detection technique
            const fontCheck = new Set([
                // Windows fonts
                'Arial', 'Calibri', 'Cambria', 'Comic Sans MS', 'Courier New', 'Georgia',
                'Helvetica', 'Impact', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana',
                // macOS fonts
                'Apple Color Emoji', 'Helvetica Neue', 'Menlo', 'San Francisco', 'SF Pro',
                // Linux fonts
                'DejaVu Sans', 'DejaVu Sans Mono', 'DejaVu Serif', 'Liberation Sans', 'Ubuntu',
                // Common web fonts
                'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Noto Sans', 'Source Sans Pro'
            ]);

            const available = [];

            // Font detection method
            const baseFonts = ['monospace', 'sans-serif', 'serif'];
            const testSize = '72px';

            const testElement = document.createElement('span');
            testElement.style.position = 'absolute';
            testElement.style.left = '-9999px';
            testElement.style.fontSize = testSize;
            testElement.innerHTML = 'mmmmmmmmmmlli';
            document.body.appendChild(testElement);

            const defaultWidths = {};
            for (const baseFont of baseFonts) {
                testElement.style.fontFamily = baseFont;
                defaultWidths[baseFont] = testElement.offsetWidth;
            }

            for (const font of fontCheck) {
                let detected = false;
                for (const baseFont of baseFonts) {
                    testElement.style.fontFamily = `'${font}', ${baseFont}`;
                    if (testElement.offsetWidth !== defaultWidths[baseFont]) {
                        detected = true;
                        break;
                    }
                }
                if (detected) {
                    available.push(font);
                }
            }

            document.body.removeChild(testElement);

            // Categorize detected fonts
            const systemFonts = available.filter(font =>
                ['Arial', 'Calibri', 'Cambria', 'Comic Sans MS', 'Courier New', 'Georgia',
                    'Helvetica', 'Impact', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana',
                    'Apple Color Emoji', 'Helvetica Neue', 'Menlo', 'San Francisco', 'SF Pro',
                    'DejaVu Sans', 'DejaVu Sans Mono', 'DejaVu Serif', 'Liberation Sans', 'Ubuntu'
                ].includes(font)
            );

            const webFonts = available.filter(font =>
                ['Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Noto Sans', 'Source Sans Pro'].includes(font)
            );

            setFontAvailability({
                standard: available,
                system: systemFonts,
                web: webFonts,
            });
        } catch (error) {
            logger.error('Error detecting font availability:', error);
            setFontAvailability({
                standard: [],
                system: [],
                web: [],
            });
        }
    }, []);

    // Updated useEffect with proper async handling and cleanup
    useEffect(() => {
        let isMounted = true;
        let fontDetectionListenerAdded = false;
        let orientationEventListener = false;
        let motionEventListener = false;
        let batteryListeners = null;

        /**
         * Initializes the data fetching and event listeners.
         * @async
         */
        const initializeData = async () => {
            try {
                if (!isMounted) return;

                // Fetch browser info and device type
                const cachedBrowserInfo = await getCachedOrFetch('browserInfo', parseBrowserInfo);
                if (isMounted) setBrowserInfo(cachedBrowserInfo);

                const cachedDeviceType = await getCachedOrFetch('deviceType', detectDeviceType);
                if (isMounted) setDeviceType(cachedDeviceType);

                // Initialize all features
                if (isMounted) {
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
                }

                // Initialize restored features
                if (isMounted) {
                    await detectHardwareCapabilities();
                    await detectMediaCapabilities();
                    detectGraphicsInfo();
                }

                // Font detection needs DOM to be ready
                if (isMounted) {
                    if (document.body) {
                        detectFontAvailability();
                    } else {
                        // Wait for DOM to be ready
                        window.addEventListener('DOMContentLoaded', detectFontAvailability);
                        fontDetectionListenerAdded = true;
                    }
                }

                // Set up event listeners
                if (isMounted) {
                    window.addEventListener('online', handleOnlineStatusChange);
                    window.addEventListener('offline', handleOnlineStatusChange);
                    window.addEventListener('orientationchange', handleScreenOrientationChange);
                }

                // Safely add device orientation and motion listeners
                if (isMounted && window.DeviceOrientationEvent) {
                    // Check if permission is required (iOS 13+)
                    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
                        try {
                            const response = await DeviceOrientationEvent.requestPermission();
                            if (response === 'granted' && isMounted) {
                                window.addEventListener('deviceorientation', handleOrientationChange);
                                orientationEventListener = true;
                            } else {
                                logger.warn('DeviceOrientation permission denied by user');
                            }
                        } catch (err) {
                            logger.warn('DeviceOrientation permission error:', err);
                            // Don't add the event listener on error
                        }
                    } else {
                        // No permission needed
                        window.addEventListener('deviceorientation', handleOrientationChange);
                        orientationEventListener = true;
                    }
                }

                if (isMounted && window.DeviceMotionEvent) {
                    // Check if permission is required (iOS 13+)
                    if (typeof DeviceMotionEvent.requestPermission === 'function') {
                        try {
                            const response = await DeviceMotionEvent.requestPermission();
                            if (response === 'granted' && isMounted) {
                                window.addEventListener('devicemotion', handleDeviceMotion);
                                motionEventListener = true;
                            } else {
                                logger.warn('DeviceMotion permission denied by user');
                            }
                        } catch (err) {
                            logger.warn('DeviceMotion permission error:', err);
                            // Don't add the event listener on error
                        }
                    } else {
                        // No permission needed
                        window.addEventListener('devicemotion', handleDeviceMotion);
                        motionEventListener = true;
                    }
                }

                // Set up battery monitoring if enabled
                if (isMounted && options.batteryInfo && 'getBattery' in navigator) {
                    try {
                        const battery = await navigator.getBattery();

                        if (isMounted) {
                            const updateBatteryInfo = () => {
                                if (isMounted) {
                                    setBatteryInfo({
                                        level: battery.level,
                                        charging: battery.charging,
                                    });
                                }
                            };

                            updateBatteryInfo();
                            battery.addEventListener('levelchange', updateBatteryInfo);
                            battery.addEventListener('chargingchange', updateBatteryInfo);

                            batteryListeners = {
                                battery,
                                updateBatteryInfo
                            };
                        }
                    } catch (err) {
                        logger.warn('Failed to get battery info:', err);
                    }
                }

                // Set up location monitoring if enabled
                if (isMounted && options.locationInfo && navigator.geolocation) {
                    try {
                        navigator.geolocation.getCurrentPosition(
                            (position) => {
                                if (isMounted) {
                                    setLocationInfo({
                                        latitude: position.coords.latitude,
                                        longitude: position.coords.longitude,
                                        accuracy: position.coords.accuracy,
                                    });
                                }
                            },
                            (error) => {
                                logger.warn('Error getting location:', error);
                            },
                            {
                                enableHighAccuracy: false,
                                maximumAge: 30000,
                                timeout: 10000
                            }
                        );
                    } catch (err) {
                        logger.warn('Error with geolocation API:', err);
                    }
                }
            } catch (error) {
                logger.error('Error in hook initialization:', error);
                // Make sure we return a minimal set of data even if there was an error
                if (isMounted) {
                    setBrowserInfo({ name: 'Unknown', version: 'Unknown', os: 'Unknown', osVersion: 'Unknown' });
                    setDeviceType('unknown');
                }
            }
        };

        // Start initialization
        initializeData();

        // Cleanup function
        return () => {
            isMounted = false;

            // Remove all event listeners
            window.removeEventListener('online', handleOnlineStatusChange);
            window.removeEventListener('offline', handleOnlineStatusChange);
            window.removeEventListener('orientationchange', handleScreenOrientationChange);

            if (orientationEventListener) {
                window.removeEventListener('deviceorientation', handleOrientationChange);
            }

            if (motionEventListener) {
                window.removeEventListener('devicemotion', handleDeviceMotion);
            }

            if (fontDetectionListenerAdded) {
                window.removeEventListener('DOMContentLoaded', detectFontAvailability);
            }

            // Clean up battery listeners
            if (batteryListeners) {
                const { battery, updateBatteryInfo } = batteryListeners;
                battery.removeEventListener('levelchange', updateBatteryInfo);
                battery.removeEventListener('chargingchange', updateBatteryInfo);
            }
        };
    }, [
        options.batteryInfo,
        options.locationInfo,
        parseBrowserInfo,
        detectDeviceType,
        handleOnlineStatusChange,
        handleOrientationChange,
        handleDeviceMotion,
        detectFeatures,
        getCachedOrFetch,
        getNetworkInfo,
        measurePerformance,
        analyzeCookieUsage,
        analyzeStorageUsage,
        generateFingerprint,
        detectColorGamut,
        estimateMemoryUsage,
        trackPageView,
        checkVibrationSupport,
        handleScreenOrientationChange,
        checkPushNotificationSupport,
        monitorPerformance,
        detectHardwareCapabilities,
        detectMediaCapabilities,
        detectGraphicsInfo,
        detectFontAvailability
    ]);

    useLayoutEffect(() => {
        try {
            const debouncedResize = debounce(handleResize, 200);
            window.addEventListener('resize', debouncedResize);

            const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            if (darkModeMediaQuery.addEventListener) {
                darkModeMediaQuery.addEventListener('change', handleDarkModeChange);
            } else if (darkModeMediaQuery.addListener) {
                darkModeMediaQuery.addListener(handleDarkModeChange);
            }

            window.addEventListener('languagechange', handleLanguageChange);
            handleAccessibilityFeaturesChange();
            window.addEventListener('resize', handleAccessibilityFeaturesChange);

            return () => {
                window.removeEventListener('resize', debouncedResize);
                if (darkModeMediaQuery.removeEventListener) {
                    darkModeMediaQuery.removeEventListener('change', handleDarkModeChange);
                } else if (darkModeMediaQuery.removeListener) {
                    darkModeMediaQuery.removeListener(handleDarkModeChange);
                }
                window.removeEventListener('languagechange', handleLanguageChange);
                window.removeEventListener('resize', handleAccessibilityFeaturesChange);
            };
        } catch (error) {
            logger.error('Error in layout effect:', error);
        }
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
        hardwareCapabilities,
        mediaCapabilities,
        graphicsInfo,
        fontAvailability,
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
        hardwareCapabilities,
        mediaCapabilities,
        graphicsInfo,
        fontAvailability,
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