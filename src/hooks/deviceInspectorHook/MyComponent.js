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
        deviceFingerprint,
        colorGamut,
        memoryUsage,
        analyticsData,
        vibrationSupport,
        screenOrientation,
        pushNotificationSupport,
        performanceData,
    } = useBrowserDeviceInfo();

    return (
        <div>
            <h2>Browser and Device Information</h2>

            <h3>Browser Info:</h3>
            {browserInfo && (
                <ul>
                    <li>Name: {browserInfo.name}</li>
                    <li>Version: {browserInfo.version}</li>
                    <li>OS: {browserInfo.os}</li>
                    <li>OS Version: {browserInfo.osVersion}</li>
                </ul>
            )}

            <h3>Device Type:</h3>
            <p>{deviceType}</p>

            <h3>Screen Info:</h3>
            <ul>
                <li>Width: {screenInfo.width}px</li>
                <li>Height: {screenInfo.height}px</li>
                <li>Pixel Ratio: {screenInfo.pixelRatio}</li>
            </ul>

            <h3>Online Status:</h3>
            <p>{onlineStatus ? 'Online' : 'Offline'}</p>

            <h3>Accessibility Features:</h3>
            <ul>
                <li>High Contrast: {accessibilityFeatures.highContrast ? 'Yes' : 'No'}</li>
                <li>Reduced Motion: {accessibilityFeatures.reducedMotion ? 'Yes' : 'No'}</li>
                <li>Screen Reader: {accessibilityFeatures.screenReader ? 'Yes' : 'No'}</li>
                <li>Text Size: {accessibilityFeatures.textSize}</li>
                <li>Contrast Preference: {accessibilityFeatures.contrastPreference}</li>
                <li>Color Blind Mode: {accessibilityFeatures.colorBlindMode}</li>
                <li>Inverted Colors: {accessibilityFeatures.invertColors ? 'Yes' : 'No'}</li>
                <li>Reduced Transparency: {accessibilityFeatures.reducedTransparency ? 'Yes' : 'No'}</li>
            </ul>

            <h3>Dark Mode Preference:</h3>
            <p>{darkModePreference ? 'Dark' : 'Light'}</p>

            <h3>Language Preference:</h3>
            <p>{languagePreference}</p>

            <h3>Battery Info:</h3>
            {batteryInfo.level !== null && (
                <ul>
                    <li>Level: {(batteryInfo.level * 100).toFixed(2)}%</li>
                    <li>Charging: {batteryInfo.charging ? 'Yes' : 'No'}</li>
                </ul>
            )}

            <h3>Location Info:</h3>
            {locationInfo.latitude !== null && locationInfo.longitude !== null && (
                <p>Latitude: {locationInfo.latitude}, Longitude: {locationInfo.longitude}</p>
            )}

            <h3>Feature Support:</h3>
            <ul>
                {Object.entries(featureSupport).map(([feature, supported]) => (
                    <li key={feature}>{feature}: {supported ? 'Supported' : 'Not supported'}</li>
                ))}
            </ul>

            <h3>Network Info:</h3>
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

            <h3>Cookie Usage:</h3>
            {cookieUsage && (
                <p>Cookies: {cookieUsage.count} (Total size: {cookieUsage.size} bytes)</p>
            )}

            <h3>Storage Usage:</h3>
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
            )}

            <h3>Device Fingerprint:</h3>
            <p>{deviceFingerprint}</p>

            <h3>Color Gamut:</h3>
            <p>{colorGamut}</p>

            <h3>Memory Usage:</h3>
            {memoryUsage && (
                <ul>
                    <li>JS Heap Size Limit: {(memoryUsage.jsHeapSizeLimit / 1048576).toFixed(2)} MB</li>
                    <li>Total JS Heap Size: {(memoryUsage.totalJSHeapSize / 1048576).toFixed(2)} MB</li>
                    <li>Used JS Heap Size: {(memoryUsage.usedJSHeapSize / 1048576).toFixed(2)} MB</li>
                </ul>
            )}

            <h3>Analytics:</h3>
            <p>Page Views: {analyticsData.pageViews}</p>

            <h3>Vibration Support:</h3>
            <p>{vibrationSupport ? 'Supported' : 'Not supported'}</p>

            <h3>Screen Orientation:</h3>
            <p>{screenOrientation}</p>

            <h3>Push Notification Support:</h3>
            <p>{pushNotificationSupport ? 'Supported' : 'Not supported'}</p>

            <h3>Performance Data:</h3>
            <ul>
                {Object.entries(performanceData).map(([key, value]) => (
                    <li key={key}>{key}: {value.toFixed(2)} ms</li>
                ))}
            </ul>
        </div>
    );
};

export default MyComponent;