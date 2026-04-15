import {useCallback, useEffect, useRef, useState} from 'react';
import type {BatteryInfo, DeviceMotion, DeviceOrientation, LocationInfo} from '../types';
import { logger } from '../utils/logger';

interface BatteryManager extends EventTarget {
    level: number;
    charging: boolean;
    addEventListener(type: 'levelchange' | 'chargingchange', listener: EventListener): void;
    removeEventListener(type: 'levelchange' | 'chargingchange', listener: EventListener): void;
}

interface NavigatorWithBattery extends Navigator {
    getBattery?: () => Promise<BatteryManager>;
}

interface DeviceSensorEventConstructor {
    requestPermission?: () => Promise<'granted' | 'denied' | 'default'>;
}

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

        // 1. Battery Status (Updated)
        const nav = navigator as NavigatorWithBattery;
        if (options.batteryInfo && nav.getBattery) {
            nav.getBattery().then((battery) => {
                if (!isMounted) return;

                const updateBattery = () => {
                    setBatteryInfo({ level: battery.level, charging: battery.charging });
                };

                updateBattery();
                battery.addEventListener('levelchange', updateBattery);
                battery.addEventListener('chargingchange', updateBattery);

                return () => {
                    battery.removeEventListener('levelchange', updateBattery);
                    battery.removeEventListener('chargingchange', updateBattery);
                };
            }).catch((error: unknown) => {
                logger.debug('Battery API blocked or unavailable', error);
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
                (error) => {
                    logger.warn('Location access denied or unavailable.', error);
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
            const DeviceOrientationEventObj = window.DeviceOrientationEvent as unknown as DeviceSensorEventConstructor;
            const DeviceMotionEventObj = window.DeviceMotionEvent as unknown as DeviceSensorEventConstructor;

            if (DeviceOrientationEventObj && typeof DeviceOrientationEventObj.requestPermission === 'function') {
                try {
                    const response = await DeviceOrientationEventObj.requestPermission();
                    if (response === 'granted' && isMounted) {
                        window.addEventListener('deviceorientation', handleOrientation);
                    }
                } catch (error) {
                    logger.debug('DeviceOrientation permission setup failed', error);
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
                } catch (error) {
                    logger.debug('DeviceMotion permission setup failed', error);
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