import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DeviceInspectorProvider, useDeviceInspector } from './index';
import type { DeviceInspectorContextState } from './types';

// Mock the logger to prevent console spam during testing
vi.mock('./utils/logger', () => ({
    logger: {
        error: vi.fn(),
        warn: vi.fn(),
        info: vi.fn(),
        debug: vi.fn(),
        trace: vi.fn(),
    },
}));

// Custom hook testing helper
function useHookInComponent(providerProps = {}) {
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
        unmount
    };
}

describe('useDeviceInspector Hook', () => {
    let originalInnerWidth: number;
    let originalInnerHeight: number;
    let originalOnLine: boolean;

    beforeEach(() => {
        vi.clearAllMocks();

        // Store original values to restore later
        originalInnerWidth = window.innerWidth;
        originalInnerHeight = window.innerHeight;
        originalOnLine = navigator.onLine;

        // Set default values for JSDOM
        Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
        Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });

        const defaultUA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';
        Object.defineProperty(navigator, 'userAgent', { writable: true, configurable: true, value: defaultUA });
    });

    afterEach(() => {
        // Restore original values
        Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: originalInnerWidth });
        Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: originalInnerHeight });
        Object.defineProperty(navigator, 'onLine', { writable: true, configurable: true, value: originalOnLine });
    });

    it('should throw an error if used outside of provider', () => {
        // Suppress React error boundary console output for this specific test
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

    it('should provide initial browser info', async () => {
        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.browserInfo).not.toBeNull();
        });

        expect(results.current?.browserInfo).toHaveProperty('name', 'Chrome');
        expect(results.current?.browserInfo).toHaveProperty('os', 'Windows');
        expect(results.current?.deviceType).toBe('desktop');
    });

    it('should detect device type as mobile when User Agent changes', async () => {
        Object.defineProperty(navigator, 'userAgent', {
            configurable: true,
            value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1'
        });

        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.deviceType).toBe('mobile');
            expect(results.current?.browserInfo?.os).toBe('iOS');
        });
    });

    it('should handle battery info when available and requested', async () => {
        // Mock the Battery API
        const mockBattery = {
            level: 0.75,
            charging: true,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn()
        };

        Object.defineProperty(navigator, 'getBattery', {
            configurable: true,
            value: vi.fn().mockResolvedValue(mockBattery)
        });

        const { results } = useHookInComponent({ options: { batteryInfo: true } });

        await waitFor(() => {
            expect(results.current?.batteryInfo.level).toBe(0.75);
            expect(results.current?.batteryInfo.charging).toBe(true);
        });
    });

    it('should handle location info when available and requested', async () => {
        // Mock the Geolocation API
        const mockPosition = {
            coords: { latitude: 40.7128, longitude: -74.0060, accuracy: 10 }
        };

        Object.defineProperty(navigator, 'geolocation', {
            configurable: true,
            value: {
                getCurrentPosition: vi.fn((successCallback) => {
                    successCallback(mockPosition);
                })
            }
        });

        const { results } = useHookInComponent({ options: { locationInfo: true } });

        await waitFor(() => {
            expect(results.current?.locationInfo).toEqual({
                latitude: 40.7128,
                longitude: -74.0060,
                accuracy: 10,
            });
        });
    });

    it('should detect network information when available', async () => {
        // Mock Connection API
        Object.defineProperty(navigator, 'connection', {
            configurable: true,
            value: {
                effectiveType: '4g',
                downlink: 10,
                rtt: 50,
                saveData: false,
                type: 'wifi',
                downlinkMax: 25,
                // ADD THESE TWO LINES:
                addEventListener: vi.fn(),
                removeEventListener: vi.fn()
            }
        });

        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.networkInfo).toEqual({
                effectiveType: '4g',
                downlink: 10,
                rtt: 50,
                saveData: false,
                type: 'wifi',
                downlinkMax: 25
            });
        });
    });

    it('should track analytics page views on mount', async () => {
        const { results } = useHookInComponent();

        await waitFor(() => {
            expect(results.current?.analyticsData.pageViews).toBe(1);
        });
    });
});