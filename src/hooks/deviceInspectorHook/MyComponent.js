import React from 'react';
import { useBrowserDeviceInfo } from './index';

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
        featureSupport,
        networkInfo,
        performanceMetrics,
        cookieUsage,
        storageUsage,
        deviceMotion,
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
            <p>Inverted Colors: {accessibilityFeatures.invertColors ? 'Enabled' : 'Disabled'}</p>
            <p>Reduced Transparency: {accessibilityFeatures.reducedTransparency ? 'Enabled' : 'Disabled'}</p>
            {batteryInfo.level !== null && (
                <p>Battery Level: {batteryInfo.level * 100}%</p>
            )}
            {locationInfo.latitude !== null && locationInfo.longitude !== null && (
                <p>Location: {locationInfo.latitude}, {locationInfo.longitude}</p>
            )}
            <h3>Feature Support:</h3>
            <ul>
                {Object.entries(featureSupport).map(([feature, supported]) => (
                    <li key={feature}>{feature}: {supported ? 'Supported' : 'Not supported'}</li>
                ))}
            </ul>
            <h3>Network Information:</h3>
            {networkInfo && (
                <ul>
                    <li>Effective Type: {networkInfo.effectiveType}</li>
                    <li>Downlink: {networkInfo.downlink} Mbps</li>
                    <li>RTT: {networkInfo.rtt} ms</li>
                    <li>Save Data: {networkInfo.saveData ? 'Enabled' : 'Disabled'}</li>
                </ul>
            )}
            <h3>Performance Metrics:</h3>
            {performanceMetrics && (
                <ul>
                    <li>Load Time: {performanceMetrics.loadTime.toFixed(2)} ms</li>
                    <li>DOM Content Loaded: {performanceMetrics.domContentLoaded.toFixed(2)} ms</li>
                    <li>First Paint: {performanceMetrics.firstPaint?.toFixed(2)} ms</li>
                    <li>First Contentful Paint: {performanceMetrics.firstContentfulPaint?.toFixed(2)} ms</li>
                </ul>
            )}
            <h3>Cookie and Storage Usage:</h3>
            {cookieUsage && (
                <p>Cookies: {cookieUsage.count} (Total size: {cookieUsage.size} bytes)</p>
            )}
            {storageUsage && (
                <ul>
                    <li>Local Storage: {storageUsage.localStorage} bytes</li>
                    <li>Session Storage: {storageUsage.sessionStorage} bytes</li>
                </ul>
            )}
            <h3>Device Motion:</h3>
            {deviceMotion.x !== null && (
                <ul>
                    <li>X: {deviceMotion.x.toFixed(2)}</li>
                    <li>Y: {deviceMotion.y.toFixed(2)}</li>
                    <li>Z: {deviceMotion.z.toFixed(2)}</li>
                </ul>
            )}+
        </div>
    );
};

export default MyComponent;