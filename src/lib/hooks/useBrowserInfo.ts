import { useState } from 'react';
import { UAParser } from 'ua-parser-js';
import type { BrowserInfo, DeviceType } from '../types';

interface ParsedBrowserState {
    browserInfo: BrowserInfo | null;
    deviceType: DeviceType;
}

const parseBrowserAndDevice = (): ParsedBrowserState => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
        return { browserInfo: null, deviceType: 'unknown' };
    }

    const parser = new UAParser(navigator.userAgent);
    const result = parser.getResult();

    const browserInfo: BrowserInfo = {
        name: result.browser.name || 'Unknown',
        version: result.browser.version || 'Unknown',
        os: result.os.name || 'Unknown',
        osVersion: result.os.version || 'Unknown',
        engine: result.engine.name || 'Unknown',
        language: navigator.language || 'en-US',
        cookieEnabled: Boolean(navigator.cookieEnabled),
        doNotTrack: navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes',
        vendor: navigator.vendor || 'Unknown',
    };

    const rawType = result.device.type;
    let deviceType: DeviceType = 'desktop';

    // Handle iPadOS 13+ reporting as desktop macOS
    const isIpadOS =
        (navigator.platform === 'MacIntel' || /Macintosh/i.test(navigator.userAgent)) &&
        typeof navigator.maxTouchPoints === 'number' &&
        navigator.maxTouchPoints > 1;

    if (isIpadOS) {
        deviceType = 'tablet';
    } else if (rawType === 'mobile' || rawType === 'tablet') {
        deviceType = rawType;
    } else if (rawType === 'smarttv' || rawType === 'console' || rawType === 'wearable' || rawType === 'embedded') {
        deviceType = 'unknown';
    }

    return { browserInfo, deviceType };
};

export const useBrowserInfo = () => {
    const [{ browserInfo, deviceType }] = useState<ParsedBrowserState>(parseBrowserAndDevice);

    return { browserInfo, deviceType };
};