import logo from './logo.svg';
import './App.css';
import React from "react";
import { BrowserDeviceInfoProvider, useBrowserDeviceInfo } from './hooks/deviceInspectorHook/index';

const MyComponent = () => {
    const { browserInfo, deviceType, screenInfo } = useBrowserDeviceInfo();

    return (
        <div>
            <p>Browser: {browserInfo.name} {browserInfo.version}</p>
            <p>Device Type: {deviceType}</p>
            <p>Screen Size: {screenInfo.width}x{screenInfo.height}</p>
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
