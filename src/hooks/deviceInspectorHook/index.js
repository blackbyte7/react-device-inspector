import React, { createContext, useContext, useState, useEffect, useLayoutEffect } from 'react';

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
        highContrast: window.matchMedia('(forced-colors: active)').matches,
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        screenReader: 'speechSynthesis' in window && window.speechSynthesis.speaking,
    });
    const [darkModePreference, setDarkModePreference] = useState(
        window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    const [languagePreference, setLanguagePreference] = useState(navigator.language);
    const [batteryInfo, setBatteryInfo] = useState({});
    const [locationInfo, setLocationInfo] = useState({});

    // Use an effect to fetch browser/device information and update state
    useEffect(() => {
        // Function to parse user agent string and extract browser information
        const parseBrowserInfo = () => {
            const userAgent = navigator.userAgent;
            const browserName = (userAgent.match(/(chrome|firefox|safari|opera|msie|trident(?=\/))\/?\s*(\d+)/i) || [])[1];
            const browserVersion = (userAgent.match(/(chrome|firefox|safari|opera|msie|trident(?=\/))\/?\s*(\d+)/i) || [])[2];
            const os = (userAgent.match(/(mac|win|linux|android|ios)/i) || [])[0];
            const osVersion = (userAgent.match(/(mac|win|linux|android|ios)\s*(\d+)/i) || [])[2];

            setBrowserInfo({
                name: browserName,
                version: browserVersion,
                os,
                osVersion,
            });
        };

        // Function to detect device type based on user agent string
        const detectDeviceType = () => {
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
        };

        // Function to handle online/offline status changes
        const handleOnlineStatusChange = () => {
            setOnlineStatus(navigator.onLine);
        };

        // Add event listeners for online/offline status changes
        window.addEventListener('online', handleOnlineStatusChange);
        window.addEventListener('offline', handleOnlineStatusChange);

        // Function to handle device orientation changes
        const handleOrientationChange = (event) => {
            const { alpha, beta, gamma } = event;
            setDeviceOrientation({ alpha, beta, gamma });
        };

        // Add event listener for device orientation changes
        window.addEventListener('deviceorientation', handleOrientationChange);

        // Fetch battery information if requested and supported
        if (options.batteryInfo && navigator.getBattery) {
            navigator.getBattery().then((battery) => {
                setBatteryInfo({
                    level: battery.level,
                    charging: battery.charging,
                });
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
                    console.error('Error getting location.', error);
                }
            );
        }

        // Parse browser info and detect device type
        parseBrowserInfo();
        detectDeviceType();

        // Clean up event listeners when the component is unmounted
        return () => {
            window.removeEventListener('deviceorientation', handleOrientationChange);
            window.removeEventListener('online', handleOnlineStatusChange);
            window.removeEventListener('offline', handleOnlineStatusChange);
        };
    }, [options.batteryInfo, options.locationInfo]);

    // Use layout effect to update screen info, dark mode preference, language preference, and accessibility features
    useLayoutEffect(() => {
        const handleResize = () => {
            setScreenInfo({
                width: window.innerWidth,
                height: window.innerHeight,
                pixelRatio: window.devicePixelRatio,
            });
        };

        const handleOrientationChange = () => {
            handleResize();
        };

        const handleDarkModeChange = (event) => {
            setDarkModePreference(event.matches);
        };

        const handleLanguageChange = () => {
            setLanguagePreference(navigator.language);
        };

        const handleVoicesChanged = () => {
            setAccessibilityFeatures((prevFeatures) => ({
                ...prevFeatures,
                screenReader: 'speechSynthesis' in window && window.speechSynthesis.speaking,
            }));
        };

        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', handleOrientationChange);
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', handleDarkModeChange);
        window.navigator.addEventListener('languagechange', handleLanguageChange);
        window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleOrientationChange);
            window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', handleDarkModeChange);
            window.navigator.removeEventListener('languagechange', handleLanguageChange);
            window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
        };
    }, []);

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