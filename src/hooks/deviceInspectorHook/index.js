import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import debounce from 'lodash/debounce';

// Create a context for browser device information
const BrowserDeviceInfoContext = createContext();

// Custom hook to access browser device information
export const useBrowserDeviceInfo = () => {
    const context = useContext(BrowserDeviceInfoContext);
    if (context === null || context === undefined) {
        console.warn('useBrowserDeviceInfo is being used outside of a BrowserDeviceInfoProvider');
    }
    return context;
};

// Provider component to wrap around components that need access to browser device information
export const BrowserDeviceInfoProvider = ({ children, options = {} }) => {
    // Return an empty context if running in a non-browser environment (e.g. server-side rendering)
    if (typeof window === 'undefined') {
        return (
            <BrowserDeviceInfoContext.Provider value={{}}>
                {children}
            </BrowserDeviceInfoContext.Provider>
        );
    }

    // Initialize state for various browser/device information
    const [browserInfo, setBrowserInfo] = useState(null);
    const [deviceOrientation, setDeviceOrientation] = useState({
        alpha: null,
        beta: null,
        gamma: null,
    });
    const [deviceType, setDeviceType] = useState(null);
    const [screenInfo, setScreenInfo] = useState({
        width: window.innerWidth,
        height: window.innerHeight,
        pixelRatio: window.devicePixelRatio,
    });
    const [onlineStatus, setOnlineStatus] = useState(navigator.onLine);
    const [accessibilityFeatures, setAccessibilityFeatures] = useState({
        highContrast: false,
        reducedMotion: false,
        screenReader: false,
        textSize: null,
        contrastPreference: null,
    });
    const [darkModePreference, setDarkModePreference] = useState(false);
    const [languagePreference, setLanguagePreference] = useState(navigator.language);
    const [batteryInfo, setBatteryInfo] = useState({});
    const [locationInfo, setLocationInfo] = useState({});

    // Function to parse user agent string and extract browser information
    const parseBrowserInfo = useCallback(() => {
        const userAgent = navigator.userAgent;
        const browserName = (userAgent.match(/(chrome|firefox|safari|opera|msie|trident|edge)\/?\s*(\d+)/i) || [])[1];
        const browserVersion = (userAgent.match(/(chrome|firefox|safari|opera|msie|trident|edge)\/?\s*(\d+)/i) || [])[2];
        const os = (userAgent.match(/(mac|win|linux|android|ios)/i) || [])[0];
        const osVersion = (userAgent.match(/(mac|win|linux|android|ios)\s*(\d+)/i) || [])[2];

        setBrowserInfo({
            name: browserName || 'Unknown',
            version: browserVersion || 'Unknown',
            os: os || 'Unknown',
            osVersion: osVersion || 'Unknown',
        });
    }, []);

    // Function to detect device type based on user agent string
    const detectDeviceType = useCallback(() => {
        const userAgent = navigator.userAgent;
        if (/android/i.test(userAgent)) {
            setDeviceType('Android');
        } else if (/ipad|iphone|ipod/i.test(userAgent)) {
            setDeviceType('iOS');
        } else if (/windows/i.test(userAgent)) {
            setDeviceType('Windows');
        } else if (/mac/i.test(userAgent)) {
            setDeviceType('Mac');
        } else if (/linux/i.test(userAgent)) {
            setDeviceType('Linux');
        } else {
            setDeviceType('Unknown');
        }
    }, []);

    // Function to handle online/offline status changes
    const handleOnlineStatusChange = useCallback(() => {
        setOnlineStatus(navigator.onLine);
    }, []);

    // Function to handle device orientation changes
    const handleOrientationChange = useCallback((event) => {
        const { alpha, beta, gamma } = event;
        setDeviceOrientation({ alpha, beta, gamma });
    }, []);

    // Function to handle screen resize
    const handleResize = useCallback(() => {
        setScreenInfo({
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: window.devicePixelRatio,
        });
    }, []);

    // Function to handle dark mode preference change
    const handleDarkModeChange = useCallback((event) => {
        setDarkModePreference(event.matches);
    }, []);

    // Function to handle language preference change
    const handleLanguageChange = useCallback(() => {
        setLanguagePreference(navigator.language);
    }, []);

    // Function to handle screen reader status change
    const handleScreenReaderChange = useCallback(() => {
        setAccessibilityFeatures((prevFeatures) => ({
            ...prevFeatures,
            screenReader: 'speechSynthesis' in window && window.speechSynthesis.speaking,
        }));
    }, []);

    // Function to handle text size preference change
    const handleTextSizeChange = useCallback(() => {
        const textSize = window.getComputedStyle(document.documentElement).getPropertyValue('font-size');
        setAccessibilityFeatures((prevFeatures) => ({
            ...prevFeatures,
            textSize,
        }));
    }, []);

    // Function to handle contrast preference change
    const handleContrastPreferenceChange = useCallback(() => {
        const contrastPreference = window.matchMedia('(prefers-contrast: more)').matches ? 'more' : 'less';
        setAccessibilityFeatures((prevFeatures) => ({
            ...prevFeatures,
            contrastPreference,
        }));
    }, []);

    // Use an effect to fetch browser/device information and update state
    useEffect(() => {
        // Parse browser info and detect device type
        parseBrowserInfo();
        detectDeviceType();

        // Add event listeners for online/offline status changes
        window.addEventListener('online', handleOnlineStatusChange);
        window.addEventListener('offline', handleOnlineStatusChange);

        // Add event listener for device orientation changes
        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', handleOrientationChange);
        }

        // Fetch battery information if requested and supported
        if (options.batteryInfo && navigator.getBattery) {
            navigator.getBattery()
                .then((battery) => {
                    setBatteryInfo({
                        level: battery.level,
                        charging: battery.charging,
                    });
                })
                .catch((error) => {
                    console.error('Error getting battery information:', error);
                });
        }

        // Fetch location information if requested and supported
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

        // Clean up event listeners when the component is unmounted
        return () => {
            window.removeEventListener('online', handleOnlineStatusChange);
            window.removeEventListener('offline', handleOnlineStatusChange);
            window.removeEventListener('deviceorientation', handleOrientationChange);
        };
    }, [options.batteryInfo, options.locationInfo, parseBrowserInfo, detectDeviceType, handleOnlineStatusChange, handleOrientationChange]);

    // Use layout effect to update screen info, dark mode preference, language preference, and accessibility features
    useLayoutEffect(() => {
        // Check for high contrast mode
        const mediaQueryList = window.matchMedia('(forced-colors: active)');
        setAccessibilityFeatures((prevFeatures) => ({
            ...prevFeatures,
            highContrast: mediaQueryList.matches,
        }));

        // Check for reduced motion preference
        const motionQueryList = window.matchMedia('(prefers-reduced-motion: reduce)');
        setAccessibilityFeatures((prevFeatures) => ({
            ...prevFeatures,
            reducedMotion: motionQueryList.matches,
        }));

        // Add event listeners for screen resize and orientation change
        const debouncedResize = debounce(handleResize, 200);
        window.addEventListener('resize', debouncedResize);
        window.addEventListener('orientationchange', debouncedResize);

        // Add event listener for dark mode preference change
        const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        darkModeQuery.addEventListener('change', handleDarkModeChange);

        // Add event listener for language preference change
        window.navigator.addEventListener('languagechange', handleLanguageChange);

        // Add event listener for screen reader status change
        if ('speechSynthesis' in window) {
            window.speechSynthesis.addEventListener('voiceschanged', handleScreenReaderChange);
        }

        // Add event listener for text size preference change
        window.addEventListener('resize', handleTextSizeChange);

        // Add event listener for contrast preference change
        const contrastQuery = window.matchMedia('(prefers-contrast: more)');
        contrastQuery.addEventListener('change', handleContrastPreferenceChange);

        // Clean up event listeners when the component is unmounted
        return () => {
            window.removeEventListener('resize', debouncedResize);
            window.removeEventListener('orientationchange', debouncedResize);
            darkModeQuery.removeEventListener('change', handleDarkModeChange);
            window.navigator.removeEventListener('languagechange', handleLanguageChange);
            window.speechSynthesis.removeEventListener('voiceschanged', handleScreenReaderChange);
            window.removeEventListener('resize', handleTextSizeChange);
            contrastQuery.removeEventListener('change', handleContrastPreferenceChange);
        };
    }, [handleResize, handleDarkModeChange, handleLanguageChange, handleScreenReaderChange, handleTextSizeChange, handleContrastPreferenceChange]);

    // Provide the browser/device information to child components
    return (
        <BrowserDeviceInfoContext.Provider
            value={{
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
            }}
        >
            {children}
        </BrowserDeviceInfoContext.Provider>
    );
};