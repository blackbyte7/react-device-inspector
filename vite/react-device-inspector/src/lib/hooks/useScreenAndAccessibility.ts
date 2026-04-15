import {useCallback, useEffect, useState} from 'react';
import debounce from 'lodash.debounce';
import type {AccessibilityFeatures, ColorGamut, Orientation, ScreenInfo} from '../types';

const getAccessibilityFeatures = (): AccessibilityFeatures => {
    if (typeof window === 'undefined') {
        return {
            highContrast: false, reducedMotion: false, screenReader: false,
            textSize: null, contrastPreference: null, colorBlindMode: null,
            invertColors: false, reducedTransparency: false,
        };
    }
    return {
        highContrast: window.matchMedia('(forced-colors: active)').matches,
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        screenReader: 'speechSynthesis' in window && window.speechSynthesis.speaking,
        textSize: window.getComputedStyle(document.documentElement).getPropertyValue('font-size'),
        contrastPreference: window.matchMedia('(prefers-contrast: more)').matches ? 'more' : 'less',
        colorBlindMode: window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
        invertColors: window.matchMedia('(inverted-colors: inverted)').matches,
        reducedTransparency: window.matchMedia('(prefers-reduced-transparency: reduce)').matches,
    };
};

const getInitialOrientation = (): Orientation => {
    if (typeof window === 'undefined') return 'unknown';
    try {
        if (window.screen && window.screen.orientation) {
            return window.screen.orientation.type.includes('portrait') ? 'portrait' : 'landscape';
        } else if (typeof window.orientation !== 'undefined') {
            const angle = window.orientation;
            if (angle === 0 || angle === 180) return 'portrait';
            if (angle === 90 || angle === -90) return 'landscape';
        }
        return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    } catch { // Empty catch block fixes the unused error variable
        return 'unknown';
    }
};

const getInitialColorGamut = (): ColorGamut => {
    if (typeof window === 'undefined') return 'unknown';
    try {
        if (window.matchMedia('(color-gamut: rec2020)').matches) return 'rec2020';
        if (window.matchMedia('(color-gamut: p3)').matches) return 'p3';
        if (window.matchMedia('(color-gamut: srgb)').matches) return 'srgb';
        return 'unknown';
    } catch {
        return 'unknown';
    }
};

export const useScreenAndAccessibility = () => {
    const isBrowser = typeof window !== 'undefined';

    const [screenInfo, setScreenInfo] = useState<ScreenInfo>(() => ({
        width: isBrowser ? window.innerWidth : 0,
        height: isBrowser ? window.innerHeight : 0,
        pixelRatio: isBrowser ? window.devicePixelRatio : 1,
    }));

    const [screenOrientation, setScreenOrientation] = useState<Orientation>(getInitialOrientation);
    const [colorGamut] = useState<ColorGamut>(getInitialColorGamut);
    const [accessibilityFeatures, setAccessibilityFeatures] = useState<AccessibilityFeatures>(getAccessibilityFeatures);

    const [darkModePreference, setDarkModePreference] = useState<boolean>(() => {
        if (isBrowser && window.matchMedia) {
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    });

    const handleResize = useCallback(() => {
        setScreenInfo({
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: window.devicePixelRatio,
        });
    }, []);

    const handleScreenOrientationChange = useCallback(() => {
        setScreenOrientation(getInitialOrientation());
    }, []);

    useEffect(() => {
        if (!isBrowser) return;

        const debouncedResize = debounce(() => {
            handleResize();
            setAccessibilityFeatures(getAccessibilityFeatures());
        }, 200);

        window.addEventListener('resize', debouncedResize);
        window.addEventListener('orientationchange', handleScreenOrientationChange);

        const handleDarkModeChange = (event: MediaQueryListEvent) => setDarkModePreference(event.matches);
        const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        if (darkModeMediaQuery.addEventListener) {
            darkModeMediaQuery.addEventListener('change', handleDarkModeChange);
        } else if ('addListener' in darkModeMediaQuery) {
            darkModeMediaQuery.addListener(handleDarkModeChange);
        }

        return () => {
            window.removeEventListener('resize', debouncedResize);
            window.removeEventListener('orientationchange', handleScreenOrientationChange);

            if (darkModeMediaQuery.removeEventListener) {
                darkModeMediaQuery.removeEventListener('change', handleDarkModeChange);
            } else if ('removeListener' in darkModeMediaQuery) {
                darkModeMediaQuery.removeListener(handleDarkModeChange);
            }
            debouncedResize.cancel();
        };
    }, [handleResize, handleScreenOrientationChange, isBrowser]);

    return {
        screenInfo,
        screenOrientation,
        darkModePreference,
        colorGamut,
        accessibilityFeatures
    };
};