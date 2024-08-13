import React, { Suspense, lazy } from 'react';
import ErrorBoundary from './hooks/deviceInspectorHook/ErrorBoundary';
import { BrowserDeviceInfoProvider } from './hooks/deviceInspectorHook/index';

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