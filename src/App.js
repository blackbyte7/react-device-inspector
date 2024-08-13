import React, { Suspense, lazy } from 'react';
import ErrorBoundary from './hooks/deviceInspectorHook/ErrorBoundary';

const LazyBrowserDeviceInfoProvider = lazy(() => import('./index').then(module => ({ default: module.BrowserDeviceInfoProvider })));
const LazyMyComponent = lazy(() => import('./hooks/deviceInspectorHook/MyComponent'));

const App = () => {
    return (
        <ErrorBoundary>
            <Suspense fallback={<div>Loading...</div>}>
                <LazyBrowserDeviceInfoProvider options={{ batteryInfo: true, locationInfo: true }}>
                    <LazyMyComponent />
                </LazyBrowserDeviceInfoProvider>
            </Suspense>
        </ErrorBoundary>
    );
};

export default App;