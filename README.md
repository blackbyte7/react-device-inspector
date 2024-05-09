# React Device Inspector

React Device Inspector is a powerful and versatile React hook that provides developers with comprehensive insights into user devices and browser settings. It offers a wide range of information, including browser details, device orientation, screen dimensions, online status, accessibility features, dark mode preference, language preference, battery status, and location information.

## Features

- Browser Information: Detects the user's browser name, version, operating system, and OS version.
- Device Type: Identifies the user's device type (e.g., Android, iOS, Windows, Mac, Linux).
- Screen Information: Provides the screen width, height, and pixel ratio.
- Online Status: Determines whether the user is currently online or offline.
- Accessibility Features: Detects various accessibility settings, such as high contrast mode, reduced motion preference, screen reader usage, preferred text size, and contrast preference.
- Dark Mode Preference: Detects if the user has enabled dark mode in their browser or operating system.
- Language Preference: Retrieves the user's preferred language setting.
- Battery Status: Provides information about the device's battery level and charging status (if supported by the browser).
- Location Information: Retrieves the user's geographical location (if permission is granted).

## Installation

To install React Device Inspector, run the following command:

```bash
npm install react-device-inspector
```

## Usage

1. Import the `BrowserDeviceInfoProvider` and `useBrowserDeviceInfo` from the package:

```jsx
import { BrowserDeviceInfoProvider, useBrowserDeviceInfo } from 'react-device-inspector';
```

2. Wrap your application or the desired component tree with the `BrowserDeviceInfoProvider`:

```jsx
const App = () => {
  return (
    <BrowserDeviceInfoProvider>
      {/* Your application components */}
    </BrowserDeviceInfoProvider>
  );
};
```

3. Use the `useBrowserDeviceInfo` hook in any component that needs access to the device and browser information:

```jsx
const MyComponent = () => {
  const { browserInfo, deviceType, screenInfo } = useBrowserDeviceInfo();

  return (
    <div>
      {browserInfo ? (
        <p>Browser: {browserInfo.name} {browserInfo.version}</p>
      ) : (
        <p>Loading browser information...</p>
      )}
      <p>Device Type: {deviceType || 'Unknown'}</p>
      <p>Screen Size: {(screenInfo.width || 0) + 'x' + (screenInfo.height || 0)}</p>
    </div>
  );
};
```

## Configuration

React Device Inspector accepts an optional `options` object as a prop to the `BrowserDeviceInfoProvider`. The available options are:

- `batteryInfo` (boolean): Set to `true` to retrieve battery information. Default is `false`.
- `locationInfo` (boolean): Set to `true` to retrieve location information. Default is `false`.

Example:

```jsx
<BrowserDeviceInfoProvider options={{ batteryInfo: true, locationInfo: true }}>
  {/* Your application components */}
</BrowserDeviceInfoProvider>
```

## Browser Support

React Device Inspector aims to support a wide range of browsers, including modern versions of Chrome, Firefox, Safari, Opera, and Edge. However, please note that certain features may have limited support in some browsers. The hook is designed to gracefully handle unsupported features and provide fallback values when necessary.

## Contributing

Contributions are welcome! If you encounter any issues, have suggestions for improvements, or would like to add new features, please open an issue or submit a pull request on the GitHub repository.

## License

React Device Inspector is open-source software licensed under the [MIT License](https://opensource.org/licenses/MIT).