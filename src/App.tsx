// src/App.tsx
import { Suspense } from 'react';
import { DeviceInspectorProvider, useDeviceInspector, ErrorBoundary } from './lib';

const Dashboard = () => {
    const {
        browserInfo,
        deviceType,
        screenInfo,
        onlineStatus,
        darkModePreference,
        batteryInfo,
        locationInfo,
        deviceFingerprint,
        networkInfo,
        hardwareCapabilities,
        screenOrientation,
        requestSensorPermission,
    } = useDeviceInspector();

    return (
        <div style={{ padding: '20px', fontFamily: 'system-ui, -apple-system, sans-serif', textAlign: 'left' }}>
            <h2 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px' }}>
                React Device Inspector - Live Demo
            </h2>

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                    gap: '20px',
                    marginTop: '20px',
                }}
            >
                <div style={{ backgroundColor: '#f8f9fa', color: '#16171d', padding: '15px', borderRadius: '8px' }}>
                    <h3>Browser Info</h3>
                    {browserInfo ? (
                        <ul style={{ margin: 0, paddingLeft: '20px' }}>
                            <li><strong>Name:</strong> {browserInfo.name}</li>
                            <li><strong>Version:</strong> {browserInfo.version}</li>
                            <li><strong>OS:</strong> {browserInfo.os} {browserInfo.osVersion}</li>
                            <li><strong>Engine:</strong> {browserInfo.engine}</li>
                            <li><strong>Language:</strong> {browserInfo.language}</li>
                        </ul>
                    ) : (
                        <p>Loading...</p>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', color: '#16171d', padding: '15px', borderRadius: '8px' }}>
                    <h3>Device & Screen</h3>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        <li><strong>Type:</strong> <span style={{ textTransform: 'capitalize' }}>{deviceType}</span></li>
                        <li><strong>Dimensions:</strong> {screenInfo.width}px x {screenInfo.height}px</li>
                        <li>
                            <strong>Orientation:</strong>{' '}
                            <span style={{ textTransform: 'capitalize' }}>{screenOrientation}</span>
                        </li>
                        <li><strong>Pixel Ratio:</strong> {screenInfo.pixelRatio}</li>
                        <li><strong>Dark Mode:</strong> {darkModePreference ? 'Enabled' : 'Disabled'}</li>
                    </ul>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', color: '#16171d', padding: '15px', borderRadius: '8px' }}>
                    <h3>Connectivity & Status</h3>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        <li>
                            <strong>Online:</strong>
                            <span
                                style={{
                                    color: onlineStatus ? 'green' : 'red',
                                    fontWeight: 'bold',
                                    marginLeft: '5px',
                                }}
                            >
                                {onlineStatus ? 'YES' : 'NO'}
                            </span>
                        </li>
                        <li>
                            <strong>Fingerprint Hash:</strong> <br />
                            <span style={{ wordBreak: 'break-all', fontSize: '0.9em' }}>
                                {deviceFingerprint || 'Generating...'}
                            </span>
                        </li>
                    </ul>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', color: '#16171d', padding: '15px', borderRadius: '8px' }}>
                    <h3>Hardware Capabilities</h3>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        <li><strong>Camera:</strong> {hardwareCapabilities.camera}</li>
                        <li><strong>Microphone:</strong> {hardwareCapabilities.microphone}</li>
                        <li><strong>Speaker:</strong> {hardwareCapabilities.speaker}</li>
                    </ul>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', color: '#16171d', padding: '15px', borderRadius: '8px' }}>
                    <h3>Sensors (Requires Opt-In Options)</h3>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        <li>
                            <strong>Battery:</strong>{' '}
                            {batteryInfo.level !== null ? `${(batteryInfo.level * 100).toFixed(0)}%` : 'N/A'}
                            {batteryInfo.charging ? ' ⚡' : ''}
                        </li>
                        <li>
                            <strong>Location:</strong>{' '}
                            {locationInfo.latitude !== null
                                ? `${locationInfo.latitude.toFixed(4)}, ${locationInfo.longitude?.toFixed(4)}`
                                : 'Denied/Unavailable'}
                        </li>
                    </ul>
                    <button
                        type="button"
                        onClick={() => void requestSensorPermission()}
                        style={{ marginTop: '10px', padding: '6px 12px', cursor: 'pointer' }}
                    >
                        Enable Motion & Orientation Sensors
                    </button>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', color: '#16171d', padding: '15px', borderRadius: '8px' }}>
                    <h3>Network</h3>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        <li><strong>Connection:</strong> {networkInfo?.effectiveType || 'Unknown'}</li>
                        <li>
                            <strong>Downlink:</strong>{' '}
                            {networkInfo?.downlink ? `${networkInfo.downlink} Mbps` : 'Unknown'}
                        </li>
                        <li><strong>Ping (RTT):</strong> {networkInfo?.rtt ? `${networkInfo.rtt} ms` : 'Unknown'}</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

const App = () => {
    return (
        <ErrorBoundary>
            <DeviceInspectorProvider options={{ batteryInfo: true, locationInfo: true }}>
                <Suspense fallback={<div>Loading Inspector...</div>}>
                    <Dashboard />
                </Suspense>
            </DeviceInspectorProvider>
        </ErrorBoundary>
    );
};

export default App;