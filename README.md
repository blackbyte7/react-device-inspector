# React Device Inspector

React Device Inspector is a comprehensive React hook that empowers developers with detailed insights into user devices and browser configurations. It leverages modern browser APIs to provide a wide array of information, making it invaluable for tasks such as responsive design, feature detection, analytics, and personalized user experiences.  It's designed to be easy to use, performant, and extensible.

## Features

React Device Inspector provides:

**1. Core Browser and Device Information:**

*   **Browser Information:**
    *   `name`: Browser name (e.g., "Chrome", "Firefox", "Safari").
    *   `version`: Browser version (e.g., "92.0.4515.131").
    *   `os`: Operating system (e.g., "Windows", "MacOS", "Android", "iOS", "Linux").
    *   `osVersion`: Operating system version (e.g., "10", "11.5.2").
    *   `engine`:  Browser engine (e.g., "Blink", "Gecko", "WebKit", "Trident").
    *   `language`: User's preferred language (e.g., "en-US").
    *   `cookieEnabled`:  Boolean indicating if cookies are enabled.
    *   `doNotTrack`: Boolean indicating if "Do Not Track" is enabled.
    *   `vendor`: Browser vendor (e.g., "Google Inc.", "Apple Inc.").

*   **Device Type:**  Detects the user's device type: `"mobile"`, `"tablet"`, or `"desktop"`.

*   **Screen Information:**
    *   `width`: Screen width in pixels.
    *   `height`: Screen height in pixels.
    *   `pixelRatio`: Device pixel ratio (e.g., 2 for Retina displays).
    *   `screenOrientation`: Screen orientation (`"portrait"` or `"landscape"`).

*   **Online Status:** `onlineStatus`: Boolean indicating if the user is currently online.

**2. Accessibility and User Preferences:**

*   **Accessibility Features:**
    *   `highContrast`:  Boolean indicating if high contrast mode is active.
    *   `reducedMotion`: Boolean indicating if reduced motion is preferred.
    *   `screenReader`: Boolean indicating if a screen reader is likely in use (based on `speechSynthesis.speaking`).
    *   `textSize`:  The computed font size of the document element.
    *   `contrastPreference`:  User's contrast preference (`"more"` or `"less"`).
    *   `colorBlindMode`:  Detected color scheme preference (`"light"` or `"dark"`).
    *   `invertColors`: Boolean indicating if colors are inverted.
    *   `reducedTransparency`:  Boolean indicating if reduced transparency is preferred.

*   **Dark Mode Preference:** `darkModePreference`: Boolean indicating if dark mode is preferred.

*   **Language Preference:** `languagePreference`: User's preferred language (e.g., "en-US").

**3. Hardware and Media Capabilities:**

*   **Battery Status** (Optional, enabled via `batteryInfo` option):
    *   `level`: Battery level (0.0 to 1.0).
    *   `charging`: Boolean indicating if the battery is charging.

*   **Location Information** (Optional, enabled via `locationInfo` option):
    *   `latitude`:  User's latitude.
    *   `longitude`: User's longitude.
    *   `accuracy`:  Accuracy of the location in meters.

*   **Hardware Capabilities:**
    * `camera`: Camera availability status (`'unknown'`, `'available'`, `'not-detected'`, `'api-not-supported'`, `'error'`).
    * `microphone`: Microphone availability status.
    * `speaker`: Speaker availability status.
    * `bluetooth`: Bluetooth availability status.
    * `usb`: USB availability status.
    * `nfc`: NFC availability status.

* **Media Capabilities:**
    * `videoCodecs`: Array of supported video codecs (e.g., `[{ codec: 'h264', support: 'full' }]`).
    * `audioCodecs`: Array of supported audio codecs.

* **Graphics Information:**
    * `renderer`:  Graphics renderer (e.g., "ANGLE (NVIDIA GeForce RTX 3080)").
    * `vendor`: Graphics vendor (e.g., "Google Inc. (NVIDIA)").
    * `webGLVersion`:  WebGL version ("1.0" or "2.0").
    * `maxTextureSize`:  Maximum texture size supported by WebGL.

**4. Network and Performance:**

*   **Network Information:**
    *   `effectiveType`:  Effective connection type (e.g., "4g").
    *   `downlink`:  Estimated download speed in Mbps.
    *   `rtt`:  Estimated round-trip time in ms.
    *   `saveData`:  Boolean indicating if data saving is enabled.
    *   `type`: Connection type (e.g., 'wifi', 'cellular').
    *   `downlinkMax`: Maximum downlink speed.

*   **Performance Metrics:**
    *   `loadTime`:  Page load time in ms.
    *   `domContentLoaded`:  DOM content loaded time in ms.
    *   `firstPaint`:  First paint time in ms.
    *   `firstContentfulPaint`:  First contentful paint time in ms.
        *   `ttfb`:  Time to first byte.
        *   `domInteractive`:  DOM interactive time.
        *   `domComplete`: DOM complete time.

* **Performance Data:**
    * `performanceData`: Object containing performance entries from `PerformanceObserver`.

**5. Device Interaction and Storage:**

*   **Device Motion:**
    *   `x`: Acceleration along the x-axis (including gravity).
    *   `y`: Acceleration along the y-axis (including gravity).
    *   `z`: Acceleration along the z-axis (including gravity).
    *   `interval`:  Update interval in ms.
    *   `acceleration`: Acceleration data (excluding gravity).
    *   `rotationRate`: Rotation rate data.

*   **Device Orientation:**
    *   `alpha`:  Orientation around the z-axis (degrees).
    *   `beta`: Orientation around the x-axis (degrees).
    *   `gamma`: Orientation around the y-axis (degrees).

*   **Device Fingerprint:** `deviceFingerprint`: A unique fingerprint generated from browser characteristics.

*   **Color Gamut:** `colorGamut`:  Detected color gamut (`"srgb"`, `"p3"`, `"rec2020"`, or `"unknown"`).

*   **Memory Usage:**
    *   `jsHeapSizeLimit`:  JavaScript heap size limit.
    *   `totalJSHeapSize`:  Total JavaScript heap size.
    *   `usedJSHeapSize`:  Used JavaScript heap size.

* **Storage Usage:**
    * `localStorage`: Local storage usage in bytes.
    * `sessionStorage`: Session storage usage in bytes.

* **Cookie Usage:**
    * `count`: Number of cookies.
    * `size`: Total size of cookies in bytes.

*   **Vibration Support:** `vibrationSupport`: Boolean indicating if the Vibration API is supported.

*   **Push Notification Support:** `pushNotificationSupport`: Boolean indicating if push notifications are supported.

*   **Available Fonts:** `fontAvailability`: lists of various fonts.

    *   `standard`: all available fonts.
    *   `system`: available system fonts.
    *   `web`: available web fonts.

**6. Feature Detection:**

*   **Feature Support:** `featureSupport`: An object indicating support for various browser features:
    *   `webGL`:  WebGL support.
    *   `webGL2`: WebGL 2 support.
    *   `webWorkers`: Web Workers support.
    *   `localStorage`: Local Storage support.
    *   `sessionStorage`: Session Storage support.
    *   `geolocation`: Geolocation API support.
    *   `webSockets`: WebSockets support.
    *   `webRTC`: WebRTC support.
    *   `touchEvents`: Touch events support.
    *   `clipboard`: Clipboard API support.
    *   `webP`: WebP image format support.
    *   `webAssembly`: WebAssembly support.
    *   `indexedDB`: IndexedDB support.
    *   `serviceWorker`: Service Worker support.

**7. Basic Analytics:**

*   **Analytics Data:** `analyticsData`:
    *   `pageViews`:  Number of page views tracked by the hook.


## Usage

```jsx
import React, { Suspense, lazy } from 'react';
import ErrorBoundary from './hooks/deviceInspectorHook/ErrorBoundary';
import { BrowserDeviceInfoProvider, useBrowserDeviceInfo } from './hooks/deviceInspectorHook/index';

// Example component to display device information
const MyComponent = () => {
  const {
    browserInfo,
    deviceType,
    screenInfo,
    onlineStatus,
    darkModePreference,
    batteryInfo, // Available if batteryInfo option is enabled
    locationInfo, // Available if locationInfo option is enabled
    deviceFingerprint,
    networkInfo
  } = useBrowserDeviceInfo();

  return (
    <div>
      <h2>Device and Browser Information</h2>
      {browserInfo ? (
        <p>Browser: {browserInfo.name} {browserInfo.version} ({browserInfo.engine}) on {browserInfo.os} {browserInfo.osVersion}</p>
      ) : (
        <p>Loading browser information...</p>
      )}
      <p>Device Type: {deviceType || 'Unknown'}</p>
      <p>Screen: {screenInfo.width} x {screenInfo.height}, Pixel Ratio: {screenInfo.pixelRatio}</p>
      <p>Online Status: {onlineStatus ? 'Online' : 'Offline'}</p>
      <p>Dark Mode: {darkModePreference ? 'Enabled' : 'Disabled'}</p>

      {batteryInfo.level !== null && (
        <p>Battery Level: {(batteryInfo.level * 100).toFixed(0)}%, Charging: {batteryInfo.charging ? 'Yes' : 'No'}</p>
      )}

      {locationInfo.latitude !== null && (
        <p>Location: Latitude: {locationInfo.latitude}, Longitude: {locationInfo.longitude}, Accuracy: {locationInfo.accuracy}m</p>
      )}
        <p>Device Fingerprint: {deviceFingerprint}</p>
        {networkInfo && (
            <p>Network: {networkInfo.effectiveType}, Downlink: {networkInfo.downlink} Mbps</p>
        )}
    </div>
  );
};

const LazyMyComponent = lazy(() => import('./hooks/deviceInspectorHook/MyComponent'));

const App = () => {
  return (
    <ErrorBoundary>
      <BrowserDeviceInfoProvider options={{ batteryInfo: true, locationInfo: true }}>
        <Suspense fallback={<div>Loading...</div>}>
          <LazyMyComponent />
        </Suspense>
      </BrowserDeviceInfoProvider>
    </ErrorBoundary>
  );
};

export default App;

```

## Configuration

The `BrowserDeviceInfoProvider` accepts an optional `options` object:

*   `batteryInfo` (boolean):  Retrieves battery information.  Defaults to `false`.
*   `locationInfo` (boolean): Retrieves location information. Defaults to `false`.  **Requires user permission.**

Example:

```jsx
<BrowserDeviceInfoProvider options={{ batteryInfo: true, locationInfo: true }}>
  {/* Your application components */}
</BrowserDeviceInfoProvider>
```

## Browser Support

React Device Inspector supports modern browsers, including:

*   Chrome
*   Firefox
*   Safari
*   Opera
*   Edge

Older browsers may have limited support for some features.  The hook is designed to degrade gracefully, providing fallback values or `null` when a feature is unavailable.

## Technologies Used

*   **React:**  The core library for building the hook and context provider.
*   **JavaScript:**  The programming language used.
*   **ua-parser-js:** Used for parsing the user agent string to extract browser and OS information.
*   **lodash/debounce:**  Used for debouncing event handlers (like resize) to improve performance.
*   **prop-types:**  Used for defining prop types for the `BrowserDeviceInfoProvider` component.
*   **Jest and @testing-library/react:** Used for comprehensive unit and integration testing.
* **Error Boundary:** Used for handling errors.


## License

Copyright (c) 2025 -  Alexander Schneider. All rights reserved. This software is closed-source and not available for distribution or modification without express written permission.

