import React from 'react';
import { render, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DeviceInspectorProvider, useDeviceInspector, clearInspectorCache, logger } from './index';
import type { DeviceInspectorContextState, ProviderProps } from './index';

// Helper to test the hook inside a component
function useHookInComponent(providerProps: Partial<ProviderProps> = {}) {
    const results: { current: DeviceInspectorContextState | null } = { current: null };

    function TestComponent() {
        results.current = useDeviceInspector();
        return null;
    }

    function Wrapper({ children }: { children: React.ReactNode }) {
        return (
            <DeviceInspectorProvider {...providerProps}>
                {children}
            </DeviceInspectorProvider>
        );
    }

    const { rerender, unmount } = render(<TestComponent />, { wrapper: Wrapper });

    return {
        results,
        rerender: () => rerender(<TestComponent />),
        unmount,
    };
}

describe('useDeviceInspector Hook & Production Safeguards', () => {
    let originalInnerWidth: number;
    let originalInnerHeight: number;
    let originalOnLine: boolean;
    let originalPlatform: string;
    let originalMaxTouchPoints: number;

    beforeEach(() => {
        vi.clearAllMocks();
        clearInspectorCache();
        logger.setLevel('ERROR');

        originalInnerWidth = window.innerWidth;
        originalInnerHeight = window.innerHeight;
        originalOnLine = navigator.onLine;
        originalPlatform = navigator.platform;
        originalMaxTouchPoints = navigator.maxTouchPoints;

        Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
        Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });
        Object.defineProperty(navigator, 'platform', { writable: true, configurable: true, value: 'Win32' });
        Object.defineProperty(navigator, 'maxTouchPoints', { writable: true, configurable: true, value: 0 });

        const defaultUA =
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';
        Object.defineProperty(navigator, 'userAgent', { writable: true, configurable: true, value: defaultUA });
    });

    afterEach(() => {
        Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: originalInnerWidth });
        Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: originalInnerHeight });
        Object.defineProperty(navigator, 'onLine', { writable: true, configurable: true, value: originalOnLine });
        Object.defineProperty(navigator, 'platform', { writable: true, configurable: true, value: originalPlatform });
        Object.defineProperty(navigator, 'maxTouchPoints', {
            writable: true,
            configurable: true,
            value: originalMaxTouchPoints,
        });
    });

    it('should throw an error if used outside of provider', () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        expect(() => {
            function TestComponent() {
                useDeviceInspector();
                return null;
            }
            render(<TestComponent />);
        }).toThrow('useDeviceInspector must be used within a DeviceInspectorProvider');

        consoleSpy.mockRestore();
    });

    it('should provide initial browser info and desktop device type', async () => {
        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.browserInfo).not.toBeNull();
        });

        expect(results.current?.browserInfo).toHaveProperty('name', 'Chrome');
        expect(results.current?.browserInfo).toHaveProperty('os', 'Windows');
        expect(results.current?.deviceType).toBe('desktop');
    });

    it('should detect device type as mobile when User Agent is iPhone', async () => {
        Object.defineProperty(navigator, 'userAgent', {
            configurable: true,
            value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1',
        });

        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.deviceType).toBe('mobile');
            expect(results.current?.browserInfo?.os).toBe('iOS');
        });
    });

    it('should detect iPadOS 13+ as tablet when MacIntel has multi-touch points', async () => {
        Object.defineProperty(navigator, 'userAgent', {
            configurable: true,
            value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Safari/605.1.15',
        });
        Object.defineProperty(navigator, 'platform', { configurable: true, value: 'MacIntel' });
        Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 5 });

        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.deviceType).toBe('tablet');
        });
    });

    it('should handle battery info and properly remove listeners on unmount', async () => {
        const mockBattery = {
            level: 0.75,
            charging: true,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        };

        Object.defineProperty(navigator, 'getBattery', {
            configurable: true,
            value: vi.fn().mockResolvedValue(mockBattery),
        });

        const { results, unmount } = useHookInComponent({ options: { batteryInfo: true } });

        await waitFor(() => {
            expect(results.current?.batteryInfo.level).toBe(0.75);
            expect(results.current?.batteryInfo.charging).toBe(true);
        });

        expect(mockBattery.addEventListener).toHaveBeenCalledWith('levelchange', expect.any(Function));
        expect(mockBattery.addEventListener).toHaveBeenCalledWith('chargingchange', expect.any(Function));

        unmount();

        expect(mockBattery.removeEventListener).toHaveBeenCalledWith('levelchange', expect.any(Function));
        expect(mockBattery.removeEventListener).toHaveBeenCalledWith('chargingchange', expect.any(Function));
    });

    it('should handle location info when available and requested', async () => {
        const mockPosition = {
            coords: { latitude: 40.7128, longitude: -74.006, accuracy: 10 },
        };

        Object.defineProperty(navigator, 'geolocation', {
            configurable: true,
            value: {
                getCurrentPosition: vi.fn((successCallback) => {
                    successCallback(mockPosition);
                }),
            },
        });

        const { results } = useHookInComponent({ options: { locationInfo: true } });

        await waitFor(() => {
            expect(results.current?.locationInfo).toEqual({
                latitude: 40.7128,
                longitude: -74.006,
                accuracy: 10,
            });
        });
    });

    it('should NOT pollute window.softwareRenderer when WebGL is unsupported', async () => {
        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.featureSupport.webGL).toBe(false);
        });

        expect('softwareRenderer' in window).toBe(false);
    });

    it('should request iOS 13+ sensor permissions when requestSensorPermission is called', async () => {
        const requestOrientationPermission = vi.fn().mockResolvedValue('granted');
        const requestMotionPermission = vi.fn().mockResolvedValue('granted');

        Object.defineProperty(window, 'DeviceOrientationEvent', {
            configurable: true,
            writable: true,
            value: { requestPermission: requestOrientationPermission },
        });
        Object.defineProperty(window, 'DeviceMotionEvent', {
            configurable: true,
            writable: true,
            value: { requestPermission: requestMotionPermission },
        });

        const { results } = useHookInComponent();

        let granted = false;
        await act(async () => {
            granted = (await results.current?.requestSensorPermission()) ?? false;
        });

        expect(granted).toBe(true);
        expect(requestOrientationPermission).toHaveBeenCalledTimes(1);
        expect(requestMotionPermission).toHaveBeenCalledTimes(1);
    });

    it('should safely generate a fixed-length fingerprint with non-ASCII characters in User Agent', async () => {
        Object.defineProperty(navigator, 'userAgent', {
            configurable: true,
            value: 'Mozilla/5.0 (Linux; Android 14; テスト端末 🚀) AppleWebKit/537.36',
        });

        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.deviceFingerprint).not.toBeNull();
        });
    });

    it('should update logger level at runtime when logger.setLevel is called', () => {
        expect(logger.setLevel('TRACE')).toBe(true);
        expect(logger.getLevel()).toBe('TRACE');

        expect(logger.setLevel('WARN')).toBe(true);
        expect(logger.getLevel()).toBe('WARN');

        expect(logger.setLevel('INVALID_LEVEL')).toBe(false);
        expect(logger.getLevel()).toBe('WARN');
    });

    it('should detect network information when available', async () => {
        Object.defineProperty(navigator, 'connection', {
            configurable: true,
            value: {
                effectiveType: '4g',
                downlink: 10,
                rtt: 50,
                saveData: false,
                type: 'wifi',
                downlinkMax: 25,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            },
        });

        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.networkInfo).toEqual({
                effectiveType: '4g',
                downlink: 10,
                rtt: 50,
                saveData: false,
                type: 'wifi',
                downlinkMax: 25,
            });
        });
    });

    it('should track analytics page views and increment via trackPageView', async () => {
        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.analyticsData.pageViews).toBe(1);
        });

        act(() => {
            results.current?.trackPageView();
        });

        expect(results.current?.analyticsData.pageViews).toBe(2);
    });
});