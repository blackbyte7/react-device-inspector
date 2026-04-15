# React Device Inspector

![NPM Version](https://img.shields.io/npm/v/react-device-inspector)
![License](https://img.shields.io/npm/l/react-device-inspector)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)

React Device Inspector is a highly optimized, strictly-typed React hook that empowers developers with detailed insights
into user devices and browser configurations. It leverages modern browser APIs to provide a wide array of information,
making it invaluable for tasks such as responsive design, feature detection, analytics, and building inclusive,
ADA-compliant user experiences.

Rebuilt from the ground up for 2026, it uses an atomic hook architecture to prevent cascading renders and supports
modern Vite/Next.js environments seamlessly.

## Installation

```bash
npm install react-device-inspector ua-parser-js
```

## Quick Start

Wrap your application in the `DeviceInspectorProvider` and consume the data using `useDeviceInspector()`.

```tsx
import React from 'react';
import {DeviceInspectorProvider, useDeviceInspector} from 'react-device-inspector';

const Dashboard = () => {
    const {browserInfo, deviceType, onlineStatus} = useDeviceInspector();

    return (
        <div>
            <h2>System Status</h2>
            <p>Browser: {browserInfo?.name} {browserInfo?.version}</p>
            <p>Device: {deviceType}</p>
            <p>Status: {onlineStatus ? 'Online' : 'Offline'}</p>
        </div>
    );
};

const App = () => {
    return (
        // Enable optional hardware sensors
        <DeviceInspectorProvider options={{batteryInfo: true, locationInfo: true}}>
            <Dashboard/>
        </DeviceInspectorProvider>
    );
};

export default App;
```

## API Reference: Returned Data

Calling `useDeviceInspector()` returns a comprehensive state object containing the following categories of data:

### 1. Core Browser & Device Information

* **`browserInfo`**:
    * `name`: Browser name (e.g., "Chrome", "Firefox", "Safari").
    * `version`: Browser version.
    * `os`: Operating system (e.g., "Windows", "MacOS", "iOS", "Android").
    * `osVersion`: Operating system version.
    * `engine`: Browser engine (e.g., "Blink", "Gecko", "WebKit").
    * `language`: User's preferred language (e.g., "en-US").
    * `cookieEnabled`: Boolean indicating if cookies are enabled.
    * `doNotTrack`: Boolean indicating if "Do Not Track" is enabled.
    * `vendor`: Browser vendor.
* **`deviceType`**: Detects the user's device form factor: `'mobile'`, `'tablet'`, `'desktop'`, or `'unknown'`.

### 2. Screen & Accessibility

* **`screenInfo`**:
    * `width`: Screen width in pixels.
    * `height`: Screen height in pixels.
    * `pixelRatio`: Device pixel ratio (e.g., 2 for Retina displays).
* **`screenOrientation`**: Current orientation (`'portrait'`, `'landscape'`, `'unknown'`).
* **`colorGamut`**: Detected color gamut (`'srgb'`, `'p3'`, `'rec2020'`, `'unknown'`).
* **`darkModePreference`**: Boolean indicating if the user prefers dark mode.
* **`accessibilityFeatures`**:
    * `highContrast`: Boolean indicating if high contrast mode is active.
    * `reducedMotion`: Boolean indicating if reduced motion is preferred.
    * `screenReader`: Boolean indicating if a screen reader is likely in use.
    * `textSize`: The computed font size of the document element.
    * `contrastPreference`: User's contrast preference (`'more'`, `'less'`, `null`).
    * `colorBlindMode`: Detected color scheme preference (`'light'`, `'dark'`, `null`).
    * `invertColors`: Boolean indicating if colors are inverted.
    * `reducedTransparency`: Boolean indicating if reduced transparency is preferred.

### 3. Hardware & Media Capabilities

* **`hardwareCapabilities`**: Availability status (`'available'`, `'not-detected'`, `'api-not-supported'`, `'error'`)
  for:
    * `camera`, `microphone`, `speaker`
    * `bluetooth`, `usb`, `nfc`
* **`graphicsInfo`**:
    * `renderer`: Graphics renderer (e.g., "ANGLE (NVIDIA GeForce RTX 3080)").
    * `vendor`: Graphics vendor.
    * `webGLVersion`: WebGL version ("1.0" or "2.0").
    * `maxTextureSize`: Maximum texture size supported by WebGL.
* **`mediaCapabilities`**:
    * `videoCodecs`: Array of supported video codecs (e.g., `[{ codec: 'h264', support: 'full' }]`).
    * `audioCodecs`: Array of supported audio codecs.
* **`fontAvailability`**: Lists of detected fonts available on the user's system categorized by `standard`, `system`,
  and `web`.
* **`vibrationSupport`**: Boolean indicating if the Vibration API is supported.
* **`pushNotificationSupport`**: Boolean indicating if push notifications are supported.

### 4. Network & Performance

* **`networkInfo`**:
    * `effectiveType`: Effective connection type (e.g., "4g").
    * `downlink`: Estimated download speed in Mbps.
    * `rtt`: Estimated round-trip time in ms.
    * `saveData`: Boolean indicating if data saving is enabled.
* **`performanceMetrics`**: Navigation timing metrics in milliseconds:
    * `loadTime`, `domContentLoaded`, `firstPaint`, `firstContentfulPaint`, `ttfb` (Time to First Byte),
      `domInteractive`, `domComplete`.
* **`memoryUsage`**:
    * `jsHeapSizeLimit`, `totalJSHeapSize`, `usedJSHeapSize` (in bytes).
* **`storageUsage`**: Size of `localStorage` and `sessionStorage` in bytes.
* **`cookieUsage`**: Total `count` and `size` (in bytes) of active cookies.

### 5. Device Sensors (Requires Configuration Opt-In)

* **`batteryInfo`**:
    * `level`: Battery level (0.0 to 1.0).
    * `charging`: Boolean indicating if the battery is currently charging.
* **`locationInfo`**:
    * `latitude`, `longitude`, `accuracy` (in meters).
* **`deviceOrientation`**: Gyroscope data (`alpha`, `beta`, `gamma` in degrees).
* **`deviceMotion`**: Accelerometer data (`x`, `y`, `z`, `interval`, `acceleration`, `rotationRate`).

### 6. System Features & Fingerprinting

* **`onlineStatus`**: Real-time boolean indicating network connectivity.
* **`languagePreference`**: Real-time tracking of the user's system language.
* **`deviceFingerprint`**: A unique, base64 encoded hash generated from browser characteristics.
* **`featureSupport`**: Boolean flags indicating support for:
    * `webGL`, `webGL2`, `webWorkers`, `localStorage`, `sessionStorage`, `geolocation`, `webSockets`, `webRTC`,
      `touchEvents`, `clipboard`, `webP`, `webAssembly`, `indexedDB`, `serviceWorker`.

## Configuration

The `DeviceInspectorProvider` accepts an optional `options` object to enable features that actively poll the system or
require explicit user permission prompts.

```tsx
<DeviceInspectorProvider
    options={{
        batteryInfo: true,   // Enables polling the navigator.getBattery() API
        locationInfo: true   // Prompts the user for Geolocation access
    }}
>
    <App/>
</DeviceInspectorProvider>
```

## Modular Architecture (Advanced)

Under the hood, `useDeviceInspector` aggregates several atomic hooks. If you want to avoid React Context entirely or
minimize your bundle size, you can import and use the atomic hooks directly:

```tsx
import {
    useBrowserInfo,
    useScreenAndAccessibility,
    useHardwareAndMedia,
    useNetworkAndPerformance,
    useDeviceSensors,
    useSystemFeatures
} from 'react-device-inspector/hooks';
```

## Browser Support

React Device Inspector supports modern browsers (Chrome, Firefox, Safari, Edge). It is designed to degrade gracefully,
returning `null` or fallback values when a feature is unsupported or restricted by privacy settings (like strict
incognito modes).

## License

MIT License. Copyright (c) 2026 Alexander Schneider.