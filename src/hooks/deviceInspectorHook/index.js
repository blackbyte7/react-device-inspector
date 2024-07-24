import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
import debounce from 'lodash/debounce';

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
    });
    const [darkModePreference, setDarkModePreference] = useState(false);
    const [languagePreference, setLanguagePreference] = useState(typeof navigator !== 'undefined' ? navigator.language : null);
    const [batteryInfo, setBatteryInfo] = useState({ level: null, charging: null });
    const [locationInfo, setLocationInfo] = useState({ latitude: null, longitude: null });

    const parseBrowserInfo = useCallback(() => {
        if (typeof navigator === 'undefined') return;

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
        } else if (userAgent.indexOf("iOS") > -1) {
            os = "iOS";
            osVersion = userAgent.match(/OS ([0-9_]+)/)[1].replace(/_/g, '.');
        }

        setBrowserInfo({ name: browserName, version: browserVersion, os, osVersion });
    }, []);

    const detectDeviceType = useCallback(() => {
        if (typeof navigator === 'undefined') return;

        const userAgent = navigator.userAgent;
        if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
            setDeviceType('mobile');
        } else if (/iPad|Tablet|PlayBook/i.test(userAgent)) {
            setDeviceType('tablet');
        } else {
            setDeviceType('desktop');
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
        }));
    }, []);

    useEffect(() => {
        parseBrowserInfo();
        detectDeviceType();

        window.addEventListener('online', handleOnlineStatusChange);
        window.addEventListener('offline', handleOnlineStatusChange);

        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', handleOrientationChange);
        }

        if (options.batteryInfo && 'getBattery' in navigator) {
            navigator.getBattery().then((battery) => {
                setBatteryInfo({
                    level: battery.level,
                    charging: battery.charging,
                });

                battery.addEventListener('levelchange', () => {
                    setBatteryInfo((prev) => ({ ...prev, level: battery.level }));
                });

                battery.addEventListener('chargingchange', () => {
                    setBatteryInfo((prev) => ({ ...prev, charging: battery.charging }));
                });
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
                    console.error('Error getting location:', error);
                }
            );
        }

        return () => {
            window.removeEventListener('online', handleOnlineStatusChange);
            window.removeEventListener('offline', handleOnlineStatusChange);
            window.removeEventListener('deviceorientation', handleOrientationChange);
        };
    }, [options.batteryInfo, options.locationInfo, parseBrowserInfo, detectDeviceType, handleOnlineStatusChange, handleOrientationChange]);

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
    ]);

    return (
        <BrowserDeviceInfoContext.Provider value={memoizedValue}>
            {children}
        </BrowserDeviceInfoContext.Provider>
    );
};