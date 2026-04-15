import {useCallback, useEffect, useState} from 'react';
import type {FeatureSupport} from '../types';
import { logger } from '../utils/logger';

export const useSystemFeatures = () => {
    const isBrowser = typeof window !== 'undefined';

    const [onlineStatus, setOnlineStatus] = useState<boolean>(isBrowser ? navigator.onLine : true);
    const [languagePreference, setLanguagePreference] = useState<string>(isBrowser ? navigator.language : 'en-US');
    const [deviceFingerprint, setDeviceFingerprint] = useState<string | null>(null);

    const [featureSupport, setFeatureSupport] = useState<FeatureSupport>({
        webGL: false, webGL2: false, webWorkers: false, localStorage: false,
        sessionStorage: false, geolocation: false, webSockets: false, webRTC: false,
        touchEvents: false, clipboard: false, webP: false, webAssembly: false,
        indexedDB: false, serviceWorker: false
    });

    const generateFingerprint = useCallback(() => {
        try {
            const components = [
                navigator.userAgent,
                navigator.language,
                new Date().getTimezoneOffset(),
                !!window.indexedDB,
                !!window.localStorage,
                !!('openDatabase' in window),
                document.documentElement.clientWidth,
                document.documentElement.clientHeight,
                window.screen.colorDepth
            ];
            const fingerprint = components.join('###');
            setDeviceFingerprint(btoa(fingerprint));
        } catch (error) {
            logger.error('Error generating device fingerprint', error); // ADD THIS
            setDeviceFingerprint(null);
        }
    }, []);

    useEffect(() => {
        if (!isBrowser) return;

        const handleOnline = () => setOnlineStatus(true);
        const handleOffline = () => setOnlineStatus(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        const handleLanguage = () => setLanguagePreference(navigator.language);
        window.addEventListener('languagechange', handleLanguage);

        generateFingerprint();

        const detectFeatures = () => {
            const supports = {
                webGL: (() => {
                    try {
                        const canvas = document.createElement('canvas');
                        return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
                    } catch {
                        return false;
                    }
                })(),
                webGL2: (() => {
                    try {
                        const canvas = document.createElement('canvas');
                        return !!(window.WebGL2RenderingContext && canvas.getContext('webgl2'));
                    } catch {
                        return false;
                    }
                })(),
                webWorkers: !!window.Worker,
                localStorage: (() => {
                    try {
                        localStorage.setItem('test', 'test');
                        localStorage.removeItem('test');
                        return true;
                    } catch {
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

            if (!supports.webGL) {
                // @ts-expect-error - Fallback polyfill
                window.softwareRenderer = {
                    render: (scene: unknown) => console.log('Rendering scene using software renderer', scene) // Fixed: changed any to unknown
                };
            }

            if (!supports.localStorage) {
                Object.defineProperty(window, 'localStorage', {
                    value: {
                        _data: {} as Record<string, string>,
                        setItem: function (id: string, val: string) {
                            return this._data[id] = String(val);
                        },
                        getItem: function (id: string) {
                            return Object.prototype.hasOwnProperty.call(this._data, id) ? this._data[id] : undefined;
                        },
                        removeItem: function (id: string) {
                            return delete this._data[id];
                        },
                        clear: function () {
                            return this._data = {};
                        }
                    },
                    writable: true,
                    configurable: true,
                    enumerable: true
                });
            }

            setFeatureSupport(supports);
        };

        detectFeatures();

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('languagechange', handleLanguage);
        };
    }, [isBrowser, generateFingerprint]);

    return {onlineStatus, languagePreference, deviceFingerprint, featureSupport};
};