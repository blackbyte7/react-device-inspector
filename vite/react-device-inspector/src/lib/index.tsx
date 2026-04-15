/* eslint-disable react-refresh/only-export-components */
import type {ReactNode} from 'react';
import React, {createContext, useContext} from 'react';
import type {DeviceInspectorContextState} from './types';

// Import all our atomic hooks
import {useBrowserInfo} from './hooks/useBrowserInfo';
import {useScreenAndAccessibility} from './hooks/useScreenAndAccessibility';
import {useHardwareAndMedia} from './hooks/useHardwareAndMedia';
import {useNetworkAndPerformance} from './hooks/useNetworkAndPerformance';
import {useDeviceSensors} from './hooks/useDeviceSensors';
import {useSystemFeatures} from './hooks/useSystemFeatures';

const DeviceInspectorContext = createContext<DeviceInspectorContextState | null>(null);

export const useDeviceInspector = (): DeviceInspectorContextState => {
    const context = useContext(DeviceInspectorContext);
    if (!context) {
        throw new Error('useDeviceInspector must be used within a DeviceInspectorProvider');
    }
    return context;
};

interface ProviderProps {
    children: ReactNode;
    options?: {
        batteryInfo?: boolean;
        locationInfo?: boolean;
    };
}

export const DeviceInspectorProvider: React.FC<ProviderProps> = ({children, options = {}}) => {
    const {browserInfo, deviceType} = useBrowserInfo();
    const {
        screenInfo,
        screenOrientation,
        darkModePreference,
        colorGamut,
        accessibilityFeatures
    } = useScreenAndAccessibility();
    const {
        hardwareCapabilities,
        mediaCapabilities,
        graphicsInfo,
        fontAvailability,
        vibrationSupport,
        pushNotificationSupport
    } = useHardwareAndMedia();
    const {
        networkInfo,
        performanceMetrics,
        performanceData,
        memoryUsage,
        storageUsage,
        cookieUsage,
        analyticsData,
        trackPageView
    } = useNetworkAndPerformance();

    const {batteryInfo, locationInfo, deviceOrientation, deviceMotion} = useDeviceSensors(options);
    const {onlineStatus, languagePreference, deviceFingerprint, featureSupport} = useSystemFeatures();

    const value: DeviceInspectorContextState = {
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
        trackPageView
    };

    return (
        <DeviceInspectorContext.Provider value={value}>
            {children}
        </DeviceInspectorContext.Provider>
    );
};