import { useCallback, useEffect, useRef, useState } from 'react';
import type { BatteryInfo, DeviceMotion, DeviceOrientation, LocationInfo, SensorOptions } from '../types';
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

export const useDeviceSensors = (options: SensorOptions = {}) => {
    const isBrowser = typeof window !== 'undefined';

    const [batteryInfo, setBatteryInfo] = useState<BatteryInfo>({ level: null, charging: null });
    const [locationInfo, setLocationInfo] = useState<LocationInfo>({ latitude: null, longitude: null, accuracy: null });
    const [deviceOrientation, setDeviceOrientation] = useState<DeviceOrientation>({
        alpha: null,
        beta: null,
        gamma: null,
    });
    const [deviceMotion, setDeviceMotion] = useState<DeviceMotion>({
        x: null,
        y: null,
        z: null,
        interval: null,
        acceleration: null,
        rotationRate: null,
    });

    // Custom throttle to prevent React from freezing during 60fps motion events
    const throttleTimers = useRef<Record<string, number>>({});
    const throttle = useCallback((key: string, fn: () => void, delay = 100) => {
        if (throttleTimers.current[key] !== undefined) return;
        fn();
        throttleTimers.current[key] = window.setTimeout(() => {
            delete throttleTimers.current[key];
        }, delay);
    }, []);

    const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
        throttle('orientation', () => {
            setDeviceOrientation({ alpha: event.alpha, beta: event.beta, gamma: event.gamma });
        }, 100);
    }, [throttle]);

    const handleMotion = useCallback((event: DeviceMotionEvent) => {
        if (!event.accelerationIncludingGravity) return;

        throttle('motion', () => {
            setDeviceMotion({
                x: event.accelerationIncludingGravity?.x ?? null,
                y: event.accelerationIncludingGravity?.y ?? null,
                z: event.accelerationIncludingGravity?.z ?? null,
                interval: event.interval ?? null,
                acceleration: event.acceleration
                    ? { x: event.acceleration.x, y: event.acceleration.y, z: event.acceleration.z }
                    : null,
                rotationRate: event.rotationRate
                    ? { alpha: event.rotationRate.alpha, beta: event.rotationRate.beta, gamma: event.rotationRate.gamma }
                    : null,
            });
        }, 100);
    }, [throttle]);

    /**
     * Explicitly requests iOS 13+ DeviceOrientation and DeviceMotion permissions.
     * Must be invoked inside a user gesture handler (e.g., button onClick).
     */
    const requestSensorPermission = useCallback(async (): Promise<boolean> => {
        if (!isBrowser) return false;
        let granted = true;

        const DeviceOrientationEventObj = window.DeviceOrientationEvent as unknown as DeviceSensorEventConstructor | undefined;
        const DeviceMotionEventObj = window.DeviceMotionEvent as unknown as DeviceSensorEventConstructor | undefined;

        try {
            if (DeviceOrientationEventObj && typeof DeviceOrientationEventObj.requestPermission === 'function') {
                const res = await DeviceOrientationEventObj.requestPermission();
                if (res === 'granted') {
                    window.addEventListener('deviceorientation', handleOrientation);
                } else {
                    granted = false;
                }
            } else {
                window.addEventListener('deviceorientation', handleOrientation);
            }

            if (DeviceMotionEventObj && typeof DeviceMotionEventObj.requestPermission === 'function') {
                const res = await DeviceMotionEventObj.requestPermission();
                if (res === 'granted') {
                    window.addEventListener('devicemotion', handleMotion);
                } else {
                    granted = false;
                }
            } else {
                window.addEventListener('devicemotion', handleMotion);
            }
        } catch (error) {
            logger.debug('Sensor permission request failed', error);
            return false;
        }

        return granted;
    }, [isBrowser, handleOrientation, handleMotion]);

    useEffect(() => {
        if (!isBrowser) return;
        let isMounted = true;
        let batteryInstance: BatteryManager | null = null;
        let updateBattery: (() => void) | null = null;

        // 1. Battery Status (Properly cleaned up on unmount)
        const nav = navigator as NavigatorWithBattery;
        if (options.batteryInfo && nav.getBattery) {
            nav.getBattery()
                .then((battery) => {
                    if (!isMounted) return;
                    batteryInstance = battery;
                    updateBattery = () => {
                        if (isMounted) {
                            setBatteryInfo({ level: battery.level, charging: battery.charging });
                        }
                    };

                    updateBattery();
                    battery.addEventListener('levelchange', updateBattery);
                    battery.addEventListener('chargingchange', updateBattery);
                })
                .catch((error: unknown) => {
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
                { enableHighAccuracy: false, maximumAge: 30000, timeout: 10000 }
            );
        }

        // 3. Device Orientation (Opt-in, and skips auto-prompt if iOS gesture is required)
        if (options.orientationInfo) {
            const DeviceOrientationEventObj = window.DeviceOrientationEvent as unknown as DeviceSensorEventConstructor | undefined;
            if (!DeviceOrientationEventObj || typeof DeviceOrientationEventObj.requestPermission !== 'function') {
                window.addEventListener('deviceorientation', handleOrientation);
            }
        }

        // 4. Device Motion (Opt-in, and skips auto-prompt if iOS gesture is required)
        if (options.motionInfo) {
            const DeviceMotionEventObj = window.DeviceMotionEvent as unknown as DeviceSensorEventConstructor | undefined;
            if (!DeviceMotionEventObj || typeof DeviceMotionEventObj.requestPermission !== 'function') {
                window.addEventListener('devicemotion', handleMotion);
            }
        }

        const currentTimers = throttleTimers.current;

        return () => {
            isMounted = false;
            if (batteryInstance && updateBattery) {
                batteryInstance.removeEventListener('levelchange', updateBattery);
                batteryInstance.removeEventListener('chargingchange', updateBattery);
            }
            window.removeEventListener('deviceorientation', handleOrientation);
            window.removeEventListener('devicemotion', handleMotion);

            // Cleanup any pending throttle timeouts
            Object.values(currentTimers).forEach(clearTimeout);
        };
    }, [
        isBrowser,
        options.batteryInfo,
        options.locationInfo,
        options.orientationInfo,
        options.motionInfo,
        handleOrientation,
        handleMotion,
    ]);

    return {
        batteryInfo,
        locationInfo,
        deviceOrientation,
        deviceMotion,
        requestSensorPermission,
    };
};