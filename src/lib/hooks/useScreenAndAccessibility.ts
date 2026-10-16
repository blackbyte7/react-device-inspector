import { useCallback, useEffect, useState } from 'react';
import type { AccessibilityFeatures, ColorGamut, ContrastPreference, Orientation, ScreenInfo } from '../types';

const createDebounce = <T extends (...args: never[]) => void>(fn: T, delay: number) => {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const debounced = (...args: Parameters<T>) => {
        if (timerId !== undefined) {
            clearTimeout(timerId);
        }
        timerId = setTimeout(() => {
            fn(...args);
        }, delay);
    };
    debounced.cancel = () => {
        if (timerId !== undefined) {
            clearTimeout(timerId);
            timerId = undefined;
        }
    };
    return debounced;
};

const safeMatchMedia = (query: string): boolean => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return false;
    }
    try {
        return Boolean(window.matchMedia(query)?.matches);
    } catch {
        return false;
    }
};

const getContrastPreference = (): ContrastPreference => {
    if (safeMatchMedia('(prefers-contrast: more)')) return 'more';
    if (safeMatchMedia('(prefers-contrast: less)')) return 'less';
    return null;
};

const getAccessibilityFeatures = (): AccessibilityFeatures => {
    if (typeof window === 'undefined') {
        return {
            highContrast: false,
            reducedMotion: false,
            screenReader: false,
            textSize: null,
            contrastPreference: null,
            colorBlindMode: null,
            invertColors: false,
            reducedTransparency: false,
        };
    }

    const isLight = safeMatchMedia('(prefers-color-scheme: light)');
    const isDark = safeMatchMedia('(prefers-color-scheme: dark)');

    return {
        highContrast: safeMatchMedia('(forced-colors: active)'),
        reducedMotion: safeMatchMedia('(prefers-reduced-motion: reduce)'),
        screenReader: Boolean('speechSynthesis' in window && window.speechSynthesis?.speaking),
        textSize: document.documentElement
            ? window.getComputedStyle(document.documentElement).getPropertyValue('font-size') || null
            : null,
        contrastPreference: getContrastPreference(),
        colorBlindMode: isLight ? 'light' : isDark ? 'dark' : null,
        invertColors: safeMatchMedia('(inverted-colors: inverted)'),
        reducedTransparency: safeMatchMedia('(prefers-reduced-transparency: reduce)'),
    };
};

const getInitialOrientation = (): Orientation => {
    if (typeof window === 'undefined') return 'unknown';
    try {
        if (window.screen?.orientation && typeof window.screen.orientation.type === 'string') {
            return window.screen.orientation.type.includes('portrait') ? 'portrait' : 'landscape';
        }
        return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    } catch {
        return 'unknown';
    }
};

const getInitialColorGamut = (): ColorGamut => {
    if (typeof window === 'undefined') return 'unknown';
    if (safeMatchMedia('(color-gamut: rec2020)')) return 'rec2020';
    if (safeMatchMedia('(color-gamut: p3)')) return 'p3';
    if (safeMatchMedia('(color-gamut: srgb)')) return 'srgb';
    return 'unknown';
};

export const useScreenAndAccessibility = () => {
    const isBrowser = typeof window !== 'undefined';

    const [screenInfo, setScreenInfo] = useState<ScreenInfo>(() => ({
        width: isBrowser ? window.innerWidth : 0,
        height: isBrowser ? window.innerHeight : 0,
        pixelRatio: isBrowser ? window.devicePixelRatio || 1 : 1,
    }));

    const [screenOrientation, setScreenOrientation] = useState<Orientation>(getInitialOrientation);
    const [colorGamut, setColorGamut] = useState<ColorGamut>(getInitialColorGamut);
    const [accessibilityFeatures, setAccessibilityFeatures] = useState<AccessibilityFeatures>(getAccessibilityFeatures);

    const [darkModePreference, setDarkModePreference] = useState<boolean>(() =>
        safeMatchMedia('(prefers-color-scheme: dark)')
    );

    const handleResize = useCallback(() => {
        setScreenInfo({
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: window.devicePixelRatio || 1,
        });
        setScreenOrientation(getInitialOrientation());
        setColorGamut(getInitialColorGamut());
    }, []);

    const handleScreenOrientationChange = useCallback(() => {
        setScreenOrientation(getInitialOrientation());
    }, []);

    useEffect(() => {
        if (!isBrowser) return;

        const debouncedResize = createDebounce(() => {
            handleResize();
            setAccessibilityFeatures(getAccessibilityFeatures());
        }, 200);

        window.addEventListener('resize', debouncedResize);
        window.addEventListener('orientationchange', handleScreenOrientationChange);

        const screenOrientationObj = window.screen?.orientation;
        if (screenOrientationObj && typeof screenOrientationObj.addEventListener === 'function') {
            screenOrientationObj.addEventListener('change', handleScreenOrientationChange);
        }

        const handleDarkModeChange = (event: MediaQueryListEvent) => {
            setDarkModePreference(event.matches);
            setAccessibilityFeatures(getAccessibilityFeatures());
        };

        const darkModeMediaQuery =
            typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

        if (darkModeMediaQuery && typeof darkModeMediaQuery.addEventListener === 'function') {
            darkModeMediaQuery.addEventListener('change', handleDarkModeChange);
        }

        return () => {
            window.removeEventListener('resize', debouncedResize);
            window.removeEventListener('orientationchange', handleScreenOrientationChange);

            if (screenOrientationObj && typeof screenOrientationObj.removeEventListener === 'function') {
                screenOrientationObj.removeEventListener('change', handleScreenOrientationChange);
            }

            if (darkModeMediaQuery && typeof darkModeMediaQuery.removeEventListener === 'function') {
                darkModeMediaQuery.removeEventListener('change', handleDarkModeChange);
            }

            debouncedResize.cancel();
        };
    }, [handleResize, handleScreenOrientationChange, isBrowser]);

    return {
        screenInfo,
        screenOrientation,
        darkModePreference,
        colorGamut,
        accessibilityFeatures,
    };
};