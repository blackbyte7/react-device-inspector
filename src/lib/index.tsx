/* eslint-disable react-refresh/only-export-components */
import type { ReactNode } from 'react';
import React, { createContext, useContext, useMemo } from 'react';
import type { DeviceInspectorContextState, SensorOptions } from './types';

// Import all atomic hooks
import { useBrowserInfo } from './hooks/useBrowserInfo';
import { useScreenAndAccessibility } from './hooks/useScreenAndAccessibility';
import { useHardwareAndMedia } from './hooks/useHardwareAndMedia';
import { useNetworkAndPerformance } from './hooks/useNetworkAndPerformance';
import { useDeviceSensors } from './hooks/useDeviceSensors';
import { useSystemFeatures } from './hooks/useSystemFeatures';

// Re-export hooks, utilities, components, and types for direct consumption
export {
    useBrowserInfo,
    useScreenAndAccessibility,
    useHardwareAndMedia,
    useNetworkAndPerformance,
    useDeviceSensors,
    useSystemFeatures,
};
export { ErrorBoundary } from './components/ErrorBoundary';
export { clearInspectorCache } from './utils/cache';
export { logger } from './utils/logger';
export type * from './types';

const DeviceInspectorContext = createContext<DeviceInspectorContextState | null>(null);

export const useDeviceInspector = (): DeviceInspectorContextState => {
    const context = useContext(DeviceInspectorContext);
    if (!context) {
        throw new Error('useDeviceInspector must be used within a DeviceInspectorProvider');
    }
    return context;
};

export interface ProviderProps {
    children: ReactNode;
    options?: SensorOptions;
}

const DEFAULT_OPTIONS: SensorOptions = {};

export const DeviceInspectorProvider: React.FC<ProviderProps> = ({ children, options = DEFAULT_OPTIONS }) => {
    const { browserInfo, deviceType } = useBrowserInfo();
    const {
        screenInfo,
        screenOrientation,
        darkModePreference,
        colorGamut,
        accessibilityFeatures,
    } = useScreenAndAccessibility();
    const {
        hardwareCapabilities,
        mediaCapabilities,
        graphicsInfo,
        fontAvailability,
        vibrationSupport,
        pushNotificationSupport,
    } = useHardwareAndMedia();
    const {
        networkInfo,
        performanceMetrics,
        performanceData,
        memoryUsage,
        storageUsage,
        cookieUsage,
        analyticsData,
        trackPageView,
    } = useNetworkAndPerformance();

    const {
        batteryInfo,
        locationInfo,
        deviceOrientation,
        deviceMotion,
        requestSensorPermission,
    } = useDeviceSensors(options);
    const { onlineStatus, languagePreference, deviceFingerprint, featureSupport } = useSystemFeatures();

    const value = useMemo<DeviceInspectorContextState>(
        () => ({
            browserInfo,
            deviceType,
            screenInfo,
            hardwareCapabilities,
            accessibilityFeatures,
            darkModePreference,
            colorGamut,
            screenOrientation,
            mediaCapabilities,
            graphicsInfo,
            fontAvailability,
            vibrationSupport,
            pushNotificationSupport,
            networkInfo,
            performanceMetrics,
            performanceData,
            memoryUsage,
            storageUsage,
            cookieUsage,
            analyticsData,
            batteryInfo,
            locationInfo,
            deviceOrientation,
            deviceMotion,
            onlineStatus,
            languagePreference,
            deviceFingerprint,
            featureSupport,
            trackPageView,
            requestSensorPermission,
        }),
        [
            browserInfo,
            deviceType,
            screenInfo,
            hardwareCapabilities,
            accessibilityFeatures,
            darkModePreference,
            colorGamut,
            screenOrientation,
            mediaCapabilities,
            graphicsInfo,
            fontAvailability,
            vibrationSupport,
            pushNotificationSupport,
            networkInfo,
            performanceMetrics,
            performanceData,
            memoryUsage,
            storageUsage,
            cookieUsage,
            analyticsData,
            batteryInfo,
            locationInfo,
            deviceOrientation,
            deviceMotion,
            onlineStatus,
            languagePreference,
            deviceFingerprint,
            featureSupport,
            trackPageView,
            requestSensorPermission,
        ]
    );

    return (
        <DeviceInspectorContext.Provider value={value}>
            {children}
        </DeviceInspectorContext.Provider>
    );
};