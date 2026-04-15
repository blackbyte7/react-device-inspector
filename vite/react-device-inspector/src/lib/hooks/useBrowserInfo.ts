import {useState} from 'react';
import {UAParser} from 'ua-parser-js';
import type {BrowserInfo, DeviceType} from '../types';

export const useBrowserInfo = () => {
    const [browserInfo] = useState<BrowserInfo | null>(() => {
        if (typeof window === 'undefined' || typeof navigator === 'undefined') return null;

        const parser = new UAParser(navigator.userAgent);
        const result = parser.getResult();

        return {
            name: result.browser.name || 'Unknown',
            version: result.browser.version || 'Unknown',
            os: result.os.name || 'Unknown',
            osVersion: result.os.version || 'Unknown',
            engine: result.engine.name || 'Unknown',
            language: navigator.language || 'en-US',
            cookieEnabled: navigator.cookieEnabled,
            doNotTrack: navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes',
            vendor: navigator.vendor || 'Unknown',
        };
    });

    const [deviceType] = useState<DeviceType>(() => {
        if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'unknown';

        const parser = new UAParser(navigator.userAgent);
        const type = parser.getResult().device.type;

        if (type === 'mobile' || type === 'tablet') {
            return type;
        } else if (type === 'smarttv' || type === 'console' || type === 'wearable') {
            return 'unknown';
        }
        return 'desktop';
    });

    return {browserInfo, deviceType};
};