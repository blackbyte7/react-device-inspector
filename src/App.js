import React from 'react';
import { BrowserDeviceInfoProvider, useBrowserDeviceInfo } from './hooks/deviceInspectorHook';

const MyComponent = () => {
    const {
        browserInfo,
        deviceType,
        screenInfo,
        onlineStatus,
        accessibilityFeatures,
        darkModePreference,
        languagePreference,
        batteryInfo,
        locationInfo,
    } = useBrowserDeviceInfo();

    return (
        <div>
            {browserInfo ? (
                <p>Browser: {browserInfo.name} {browserInfo.version}</p>
            ) : (
                <p>Loading browser information...</p>
            )}
            <p>Device Type: {deviceType || 'Unknown'}</p>
            <p>Screen Size: {(screenInfo.width || 0) + 'x' + (screenInfo.height || 0)}</p>
            <p>Online Status: {onlineStatus ? 'Online' : 'Offline'}</p>
            <p>Dark Mode: {darkModePreference ? 'Enabled' : 'Disabled'}</p>
            <p>Language: {languagePreference}</p>
            <p>High Contrast: {accessibilityFeatures.highContrast ? 'Enabled' : 'Disabled'}</p>
            <p>Reduced Motion: {accessibilityFeatures.reducedMotion ? 'Enabled' : 'Disabled'}</p>
            {batteryInfo.level !== null && (
                <p>Battery Level: {batteryInfo.level * 100}%</p>
            )}
            {locationInfo.latitude !== null && locationInfo.longitude !== null && (
                <p>Location: {locationInfo.latitude}, {locationInfo.longitude}</p>
            )}
        </div>
    );
};

const App = () => {
    return (
        <BrowserDeviceInfoProvider options={{ batteryInfo: true, locationInfo: true }}>
            <MyComponent />
        </BrowserDeviceInfoProvider>
    );
};

export default App;