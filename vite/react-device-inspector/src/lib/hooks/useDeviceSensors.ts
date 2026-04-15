import {useCallback, useEffect, useRef, useState} from 'react';
import type {BatteryInfo, DeviceMotion, DeviceOrientation, LocationInfo} from '../types';

interface SensorOptions {
    batteryInfo?: boolean;
    locationInfo?: boolean;
}

export const useDeviceSensors = (options: SensorOptions) => {
    const isBrowser = typeof window !== 'undefined';

    const [batteryInfo, setBatteryInfo] = useState<BatteryInfo>({level: null, charging: null});
    const [locationInfo, setLocationInfo] = useState<LocationInfo>({latitude: null, longitude: null, accuracy: null});
    const [deviceOrientation, setDeviceOrientation] = useState<DeviceOrientation>({
        alpha: null,
        beta: null,
        gamma: null
    });
    const [deviceMotion, setDeviceMotion] = useState<DeviceMotion>({
        x: null, y: null, z: null, interval: null, acceleration: null, rotationRate: null
    });

    // Custom throttle to prevent React from freezing during 60fps motion events
    const throttleTimers = useRef<Record<string, number>>({});
    const throttle = useCallback((key: string, fn: () => void, delay = 100) => {
        if (throttleTimers.current[key]) return;
        fn();
        throttleTimers.current[key] = window.setTimeout(() => {
            delete throttleTimers.current[key];
        }, delay);
    }, []);

    useEffect(() => {
        if (!isBrowser) return;
        let isMounted = true;

        // 1. Battery Status
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const nav = navigator as any;
        if (options.batteryInfo && 'getBattery' in nav) {
            nav.getBattery().then((battery: any) => {
                if (!isMounted) return;

                const updateBattery = () => {
                    setBatteryInfo({level: battery.level, charging: battery.charging});
                };

                updateBattery();
                battery.addEventListener('levelchange', updateBattery);
                battery.addEventListener('chargingchange', updateBattery);

                return () => {
                    battery.removeEventListener('levelchange', updateBattery);
                    battery.removeEventListener('chargingchange', updateBattery);
                };
            }).catch(() => {
                // Silently fail if battery API is blocked
            });
        }

        // 2. Geolocation (Only if explicitly requested)
        if (options.locationInfo && 'geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    if (isMounted) {
                        setLocationInfo({
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude,
                            accuracy: position.coords.accuracy,
                        });
                    }
                },
                () => {
                    console.warn('[DeviceInspector] Location access denied or unavailable.');
                },
                {enableHighAccuracy: false, maximumAge: 30000, timeout: 10000}
            );
        }

        // 3. Device Orientation (Gyroscope)
        const handleOrientation = (event: DeviceOrientationEvent) => {
            throttle('orientation', () => {
                setDeviceOrientation({alpha: event.alpha, beta: event.beta, gamma: event.gamma});
            }, 100);
        };

        // 4. Device Motion (Accelerometer)
        const handleMotion = (event: DeviceMotionEvent) => {
            if (!event.accelerationIncludingGravity) return;

            throttle('motion', () => {
                setDeviceMotion({
                    x: event.accelerationIncludingGravity?.x ?? null,
                    y: event.accelerationIncludingGravity?.y ?? null,
                    z: event.accelerationIncludingGravity?.z ?? null,
                    interval: event.interval ?? null,
                    acceleration: event.acceleration ? {
                        x: event.acceleration.x, y: event.acceleration.y, z: event.acceleration.z
                    } : null,
                    rotationRate: event.rotationRate ? {
                        alpha: event.rotationRate.alpha, beta: event.rotationRate.beta, gamma: event.rotationRate.gamma
                    } : null,
                });
            }, 100);
        };

        // Safely request permissions for iOS 13+
        const setupSensors = async () => {
            const DeviceOrientationEventObj = window.DeviceOrientationEvent as any;
            const DeviceMotionEventObj = window.DeviceMotionEvent as any;

            if (DeviceOrientationEventObj && typeof DeviceOrientationEventObj.requestPermission === 'function') {
                try {
                    const response = await DeviceOrientationEventObj.requestPermission();
                    if (response === 'granted' && isMounted) {
                        window.addEventListener('deviceorientation', handleOrientation);
                    }
                } catch {
                    // User must initiate this via a click event on iOS, so this might fail on initial load.
                }
            } else {
                window.addEventListener('deviceorientation', handleOrientation);
            }

            if (DeviceMotionEventObj && typeof DeviceMotionEventObj.requestPermission === 'function') {
                try {
                    const response = await DeviceMotionEventObj.requestPermission();
                    if (response === 'granted' && isMounted) {
                        window.addEventListener('devicemotion', handleMotion);
                    }
                } catch {
                    // Fails silently if not triggered by user interaction
                }
            } else {
                window.addEventListener('devicemotion', handleMotion);
            }
        };

        setupSensors();

        return () => {
            isMounted = false;
            window.removeEventListener('deviceorientation', handleOrientation);
            window.removeEventListener('devicemotion', handleMotion);

            // Cleanup any pending throttle timeouts
            Object.values(throttleTimers.current).forEach(clearTimeout);
        };
    }, [isBrowser, options.batteryInfo, options.locationInfo, throttle]);

    return {batteryInfo, locationInfo, deviceOrientation, deviceMotion};
};