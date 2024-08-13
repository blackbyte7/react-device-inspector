import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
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
    const [darkModePreference, setDarkModePreference] = useState(false);
    const [languagePreference, setLanguagePreference] = useState(typeof navigator !== 'undefined' ? navigator.language : null);
    const [batteryInfo, setBatteryInfo] = useState({ level: null, charging: null });
    const [locationInfo, setLocationInfo] = useState({ latitude: null, longitude: null });
    const [featureSupport, setFeatureSupport] = useState({});
    const [cache, setCache] = useState({});

    const getCachedOrFetch = useCallback((key, fetchFn) => {
        if (cache[key]) {
            return cache[key];
        }
        const value = fetchFn();
        setCache(prevCache => ({ ...prevCache, [key]: value }));
        return value;
    }, [cache]);

    const parseBrowserInfo = useCallback(() => {
        if (typeof navigator === 'undefined') return null;

        const userAgent = navigator.userAgent;
        let browserName = 'Unknown';
        let browserVersion = 'Unknown';
        let os = 'Unknown';
        let osVersion = 'Unknown';

        if (userAgent.includes("Firefox")) {
            browserName = "Firefox";
        } else if (userAgent.includes("Opera") || userAgent.includes("OPR")) {
            browserName = "Opera";
        } else if (userAgent.includes("Trident")) {
            browserName = "Internet Explorer";
        } else if (userAgent.includes("Edge")) {
            browserName = "Edge";
        } else if (userAgent.includes("Chrome")) {
            browserName = "Chrome";
        } else if (userAgent.includes("Safari")) {
            browserName = "Safari";
        }

        if (userAgent.includes("Win")) {
            os = "Windows";
        } else if (userAgent.includes("Mac")) {
            os = "MacOS";
        } else if (userAgent.includes("Linux")) {
            os = "Linux";
        } else if (userAgent.includes("Android")) {
            os = "Android";
        } else if (userAgent.includes("like Mac")) {
            os = "iOS";
        }

        const versionMatch = userAgent.match(new RegExp(`${browserName}\\/([0-9.]+)`));
        if (versionMatch) browserVersion = versionMatch[1];

        const osVersionMatch = userAgent.match(/(Windows NT|Mac OS X|Android|CPU OS) ([0-9._]+)/);
        if (osVersionMatch) osVersion = osVersionMatch[2].replace(/_/g, '.');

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
            webGL: !!window.WebGLRenderingContext,
            webWorkers: !!window.Worker,
            localStorage: !!window.localStorage,
            sessionStorage: !!window.sessionStorage,
            geolocation: 'geolocation' in navigator,
            webSockets: 'WebSocket' in window,
            webRTC: 'RTCPeerConnection' in window,
            touchEvents: 'ontouchstart' in window,
            clipboard: navigator.clipboard !== undefined,
        };

        const fallbacks = {
            webGL: () => {
                logger.warn('WebGL not supported. Using software rendering fallback.');
                // Implement a software rendering fallback here
            },
            localStorage: () => {
                logger.warn('localStorage not supported. Using in-memory storage fallback.');
                // Implement an in-memory storage fallback here
            },
            // Add more fallbacks as needed
        };

        Object.entries(features).forEach(([feature, supported]) => {
            if (!supported && fallbacks[feature]) {
                fallbacks[feature]();
            }
        });

        setFeatureSupport(features);
    }, []);

    useEffect(() => {
        const cachedBrowserInfo = getCachedOrFetch('browserInfo', parseBrowserInfo);
        setBrowserInfo(cachedBrowserInfo);

        const cachedDeviceType = getCachedOrFetch('deviceType', detectDeviceType);
        setDeviceType(cachedDeviceType);

        detectFeatures();

        window.addEventListener('online', handleOnlineStatusChange);
        window.addEventListener('offline', handleOnlineStatusChange);

        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', handleOrientationChange);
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
        };
    }, [options.batteryInfo, options.locationInfo, parseBrowserInfo, detectDeviceType, handleOnlineStatusChange, handleOrientationChange, detectFeatures, getCachedOrFetch]);

    useLayoutEffect(() => {
        const debouncedResize = debounce(handleResize, 200);
        window.addEventListener('resize', debouncedResize);
        window.addEventListener('orientationchange', debouncedResize);

        const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        darkModeQuery.addEventListener('change', handleDarkModeChange);

        window.addEventListener('languagechange', handleLanguageChange);

        handleAccessibilityFeaturesChange();
        window.addEventListener('resize', handleAccessibilityFeaturesChange);

        return () => {
            window.removeEventListener('resize', debouncedResize);
            window.removeEventListener('orientationchange', debouncedResize);
            darkModeQuery.removeEventListener('change', handleDarkModeChange);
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