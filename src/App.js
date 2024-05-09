import logo from './logo.svg';
import './App.css';
import React from "react";
import { BrowserDeviceInfoProvider, useBrowserDeviceInfo } from './hooks/deviceInspectorHook/index';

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


const App = () => {
    return (
        <BrowserDeviceInfoProvider>
            <MyComponent />
        </BrowserDeviceInfoProvider>
    );
};

export default App;
