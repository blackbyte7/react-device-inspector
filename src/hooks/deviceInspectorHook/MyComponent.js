import React from 'react';
import { useBrowserDeviceInfo } from './index';

const MyComponent = () => {
    const {
        browserInfo,
        deviceOrientation,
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
        hardwareCapabilities,
        mediaCapabilities,
        graphicsInfo,
        fontAvailability,
    } = useBrowserDeviceInfo();

    // Helper function to render lists
    const renderList = (obj, title) => {
        if (!obj || typeof obj !== 'object' || Object.keys(obj).length === 0) {
            return <p>No {title.toLowerCase()} data available</p>;
        }

        return (
            <div>
                <h4>{title}</h4>
                <ul>
                    {Object.entries(obj).map(([key, value]) => {
                        // Handle nested objects or arrays
                        if (value !== null && typeof value === 'object') {
                            if (Array.isArray(value)) {
                                return (
                                    <li key={key}>
                                        <strong>{key}:</strong> {value.join(', ')}
                                    </li>
                                );
                            } else {
                                return (
                                    <li key={key}>
                                        <strong>{key}:</strong>
                                        <ul>
                                            {Object.entries(value).map(([nestedKey, nestedValue]) => (
                                                <li key={nestedKey}>
                                                    <strong>{nestedKey}:</strong> {
                                                    nestedValue === true ? 'Yes' :
                                                        nestedValue === false ? 'No' :
                                                            nestedValue === null ? 'Not available' :
                                                                String(nestedValue)
                                                }
                                                </li>
                                            ))}
                                        </ul>
                                    </li>
                                );
                            }
                        }

                        // Format the value for display
                        const displayValue =
                            value === true ? 'Yes' :
                                value === false ? 'No' :
                                    value === null ? 'Not available' :
                                        String(value);

                        return (
                            <li key={key}>
                                <strong>{key}:</strong> {displayValue}
                            </li>
                        );
                    })}
                </ul>
            </div>
        );
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h2 style={{ borderBottom: '2px solid #4CAF50', paddingBottom: '10px' }}>Browser and Device Information</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '20px' }}>
                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Browser Info:</h3>
                    {browserInfo && (
                        <ul>
                            <li><strong>Name:</strong> {browserInfo.name}</li>
                            <li><strong>Version:</strong> {browserInfo.version}</li>
                            <li><strong>OS:</strong> {browserInfo.os}</li>
                            <li><strong>OS Version:</strong> {browserInfo.osVersion}</li>
                            <li><strong>Engine:</strong> {browserInfo.engine}</li>
                            <li><strong>Language:</strong> {browserInfo.language}</li>
                            <li><strong>Cookie Enabled:</strong> {browserInfo.cookieEnabled ? 'Yes' : 'No'}</li>
                            <li><strong>Do Not Track:</strong> {browserInfo.doNotTrack ? 'Enabled' : 'Disabled'}</li>
                        </ul>
                    )}

                    <h3>Device Type:</h3>
                    <p>{deviceType}</p>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Screen Information:</h3>
                    <ul>
                        <li><strong>Width:</strong> {screenInfo.width}px</li>
                        <li><strong>Height:</strong> {screenInfo.height}px</li>
                        <li><strong>Pixel Ratio:</strong> {screenInfo.pixelRatio}</li>
                        <li><strong>Orientation:</strong> {screenOrientation || 'Unknown'}</li>
                    </ul>

                    <h3>Online Status:</h3>
                    <p>{onlineStatus ? 'Online' : 'Offline'}</p>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Hardware Capabilities:</h3>
                    <ul>
                        <li><strong>Camera:</strong> {hardwareCapabilities.camera}</li>
                        <li><strong>Microphone:</strong> {hardwareCapabilities.microphone}</li>
                        <li><strong>Speaker:</strong> {hardwareCapabilities.speaker}</li>
                        <li><strong>Bluetooth:</strong> {hardwareCapabilities.bluetooth}</li>
                        <li><strong>USB:</strong> {hardwareCapabilities.usb}</li>
                        <li><strong>NFC:</strong> {hardwareCapabilities.nfc}</li>
                    </ul>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Graphics Information:</h3>
                    {graphicsInfo.renderer && (
                        <ul>
                            <li><strong>Renderer:</strong> {graphicsInfo.renderer}</li>
                            <li><strong>Vendor:</strong> {graphicsInfo.vendor}</li>
                            <li><strong>WebGL Version:</strong> {graphicsInfo.webGLVersion}</li>
                            <li><strong>Max Texture Size:</strong> {graphicsInfo.maxTextureSize}px</li>
                        </ul>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Media Capabilities:</h3>

                    <h4>Video Codecs:</h4>
                    <ul>
                        {mediaCapabilities.videoCodecs && mediaCapabilities.videoCodecs.map((codec, index) => (
                            <li key={index}><strong>{codec.codec}:</strong> {codec.support}</li>
                        ))}
                        {(!mediaCapabilities.videoCodecs || mediaCapabilities.videoCodecs.length === 0) && (
                            <li>No video codec information available</li>
                        )}
                    </ul>

                    <h4>Audio Codecs:</h4>
                    <ul>
                        {mediaCapabilities.audioCodecs && mediaCapabilities.audioCodecs.map((codec, index) => (
                            <li key={index}><strong>{codec.codec}:</strong> {codec.support}</li>
                        ))}
                        {(!mediaCapabilities.audioCodecs || mediaCapabilities.audioCodecs.length === 0) && (
                            <li>No audio codec information available</li>
                        )}
                    </ul>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Device Motion:</h3>
                    {deviceMotion.x !== null && (
                        <div>
                            <h4>Acceleration Including Gravity:</h4>
                            <ul>
                                <li><strong>X:</strong> {deviceMotion.x?.toFixed(2)}</li>
                                <li><strong>Y:</strong> {deviceMotion.y?.toFixed(2)}</li>
                                <li><strong>Z:</strong> {deviceMotion.z?.toFixed(2)}</li>
                            </ul>

                            {deviceMotion.interval && (
                                <p><strong>Update Interval:</strong> {deviceMotion.interval}ms</p>
                            )}

                            {deviceMotion.acceleration && (
                                <div>
                                    <h4>Acceleration:</h4>
                                    <ul>
                                        <li><strong>X:</strong> {deviceMotion.acceleration.x?.toFixed(2)}</li>
                                        <li><strong>Y:</strong> {deviceMotion.acceleration.y?.toFixed(2)}</li>
                                        <li><strong>Z:</strong> {deviceMotion.acceleration.z?.toFixed(2)}</li>
                                    </ul>
                                </div>
                            )}

                            {deviceMotion.rotationRate && (
                                <div>
                                    <h4>Rotation Rate:</h4>
                                    <ul>
                                        <li><strong>Alpha:</strong> {deviceMotion.rotationRate.alpha?.toFixed(2)}</li>
                                        <li><strong>Beta:</strong> {deviceMotion.rotationRate.beta?.toFixed(2)}</li>
                                        <li><strong>Gamma:</strong> {deviceMotion.rotationRate.gamma?.toFixed(2)}</li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                    {deviceMotion.x === null && <p>No motion data available</p>}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Device Orientation:</h3>
                    {deviceOrientation.alpha !== null ? (
                        <ul>
                            <li><strong>Alpha:</strong> {deviceOrientation.alpha?.toFixed(2)}°</li>
                            <li><strong>Beta:</strong> {deviceOrientation.beta?.toFixed(2)}°</li>
                            <li><strong>Gamma:</strong> {deviceOrientation.gamma?.toFixed(2)}°</li>
                        </ul>
                    ) : (
                        <p>No orientation data available</p>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Network Info:</h3>
                    {networkInfo && (
                        <ul>
                            <li><strong>Effective Type:</strong> {networkInfo.effectiveType}</li>
                            <li><strong>Downlink:</strong> {networkInfo.downlink} Mbps</li>
                            <li><strong>Round Trip Time:</strong> {networkInfo.rtt} ms</li>
                            <li><strong>Save Data:</strong> {networkInfo.saveData ? 'Enabled' : 'Disabled'}</li>
                            {networkInfo.type && <li><strong>Connection Type:</strong> {networkInfo.type}</li>}
                            {networkInfo.downlinkMax && <li><strong>Max Downlink:</strong> {networkInfo.downlinkMax} Mbps</li>}
                        </ul>
                    )}
                    {!networkInfo && <p>No network information available</p>}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Available Fonts:</h3>
                    {fontAvailability.system && fontAvailability.system.length > 0 ? (
                        <div>
                            <h4>System Fonts ({fontAvailability.system.length}):</h4>
                            <div style={{ maxHeight: '200px', overflowY: 'auto', padding: '5px', border: '1px solid #ddd' }}>
                                {fontAvailability.system.join(', ')}
                            </div>

                            {fontAvailability.web && fontAvailability.web.length > 0 && (
                                <div>
                                    <h4>Web Fonts ({fontAvailability.web.length}):</h4>
                                    <div style={{ maxHeight: '100px', overflowY: 'auto', padding: '5px', border: '1px solid #ddd' }}>
                                        {fontAvailability.web.join(', ')}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <p>No font information available</p>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Accessibility Features:</h3>
                    <ul>
                        <li><strong>High Contrast:</strong> {accessibilityFeatures.highContrast ? 'Yes' : 'No'}</li>
                        <li><strong>Reduced Motion:</strong> {accessibilityFeatures.reducedMotion ? 'Yes' : 'No'}</li>
                        <li><strong>Screen Reader:</strong> {accessibilityFeatures.screenReader ? 'Yes' : 'No'}</li>
                        <li><strong>Text Size:</strong> {accessibilityFeatures.textSize}</li>
                        <li><strong>Contrast Preference:</strong> {accessibilityFeatures.contrastPreference}</li>
                        <li><strong>Color Blind Mode:</strong> {accessibilityFeatures.colorBlindMode}</li>
                        <li><strong>Inverted Colors:</strong> {accessibilityFeatures.invertColors ? 'Yes' : 'No'}</li>
                        <li><strong>Reduced Transparency:</strong> {accessibilityFeatures.reducedTransparency ? 'Yes' : 'No'}</li>
                    </ul>

                    <h3>Dark Mode Preference:</h3>
                    <p>{darkModePreference ? 'Dark' : 'Light'}</p>

                    <h3>Language Preference:</h3>
                    <p>{languagePreference}</p>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Battery Info:</h3>
                    {batteryInfo.level !== null ? (
                        <ul>
                            <li><strong>Level:</strong> {(batteryInfo.level * 100).toFixed(2)}%</li>
                            <li><strong>Charging:</strong> {batteryInfo.charging ? 'Yes' : 'No'}</li>
                        </ul>
                    ) : (
                        <p>Battery information not available</p>
                    )}

                    <h3>Location Info:</h3>
                    {locationInfo.latitude !== null && locationInfo.longitude !== null ? (
                        <ul>
                            <li><strong>Latitude:</strong> {locationInfo.latitude}</li>
                            <li><strong>Longitude:</strong> {locationInfo.longitude}</li>
                            {locationInfo.accuracy && <li><strong>Accuracy:</strong> {locationInfo.accuracy} meters</li>}
                        </ul>
                    ) : (
                        <p>Location information not available</p>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Feature Support:</h3>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                        gap: '10px'
                    }}>
                        {Object.entries(featureSupport)
                            .filter(([_, supported]) => typeof supported === 'boolean')
                            .map(([feature, supported]) => (
                                <div key={feature} style={{
                                    padding: '8px',
                                    backgroundColor: supported ? '#e8f5e9' : '#ffebee',
                                    borderRadius: '4px'
                                }}>
                                    <strong>{feature}:</strong> {supported ? 'Yes' : 'No'}
                                </div>
                            ))}
                    </div>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Performance Metrics:</h3>
                    {performanceMetrics ? (
                        <ul>
                            <li><strong>Load Time:</strong> {performanceMetrics.loadTime?.toFixed(2)} ms</li>
                            <li><strong>DOM Content Loaded:</strong> {performanceMetrics.domContentLoaded?.toFixed(2)} ms</li>
                            <li><strong>First Paint:</strong> {performanceMetrics.firstPaint?.toFixed(2)} ms</li>
                            <li><strong>First Contentful Paint:</strong> {performanceMetrics.firstContentfulPaint?.toFixed(2)} ms</li>
                            {performanceMetrics.ttfb && <li><strong>Time to First Byte:</strong> {performanceMetrics.ttfb?.toFixed(2)} ms</li>}
                            {performanceMetrics.domInteractive && <li><strong>DOM Interactive:</strong> {performanceMetrics.domInteractive?.toFixed(2)} ms</li>}
                            {performanceMetrics.domComplete && <li><strong>DOM Complete:</strong> {performanceMetrics.domComplete?.toFixed(2)} ms</li>}
                        </ul>
                    ) : (
                        <p>Performance metrics not available</p>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Storage Usage:</h3>
                    {storageUsage && (
                        <ul>
                            <li><strong>Local Storage:</strong> {(storageUsage.localStorage / 1024).toFixed(2)} KB</li>
                            <li><strong>Session Storage:</strong> {(storageUsage.sessionStorage / 1024).toFixed(2)} KB</li>
                        </ul>
                    )}

                    <h3>Cookie Usage:</h3>
                    {cookieUsage && (
                        <p>{cookieUsage.count} cookies (Total size: {cookieUsage.size} bytes)</p>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Memory Usage:</h3>
                    {memoryUsage && (
                        <ul>
                            <li><strong>JS Heap Size Limit:</strong> {memoryUsage.jsHeapSizeLimit ? (memoryUsage.jsHeapSizeLimit / 1048576).toFixed(2) + ' MB' : 'Unknown'}</li>
                            <li><strong>Total JS Heap Size:</strong> {memoryUsage.totalJSHeapSize ? (memoryUsage.totalJSHeapSize / 1048576).toFixed(2) + ' MB' : 'Unknown'}</li>
                            <li><strong>Used JS Heap Size:</strong> {memoryUsage.usedJSHeapSize ? (memoryUsage.usedJSHeapSize / 1048576).toFixed(2) + ' MB' : 'Unknown'}</li>
                        </ul>
                    )}
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    <h3>Other Information:</h3>
                    <ul>
                        <li><strong>Color Gamut:</strong> {colorGamut || 'Unknown'}</li>
                        <li><strong>Vibration Support:</strong> {vibrationSupport ? 'Yes' : 'No'}</li>
                        <li><strong>Push Notification Support:</strong> {pushNotificationSupport ? 'Yes' : 'No'}</li>
                        <li><strong>Device Fingerprint:</strong> {deviceFingerprint ? deviceFingerprint.substring(0, 16) + '...' : 'Not available'}</li>
                        <li><strong>Page Views:</strong> {analyticsData.pageViews}</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default MyComponent;