export type DeviceType = 'mobile' | 'tablet' | 'desktop' | 'unknown';
export type Orientation = 'portrait' | 'landscape' | 'unknown';
export type ColorGamut = 'srgb' | 'p3' | 'rec2020' | 'unknown';
export type ContrastPreference = 'more' | 'less' | null;
export type ColorBlindMode = 'light' | 'dark' | null;

export interface SensorOptions {
    batteryInfo?: boolean;
    locationInfo?: boolean;
    orientationInfo?: boolean;
    motionInfo?: boolean;
}

export interface BrowserInfo {
    name: string;
    version: string;
    os: string;
    osVersion: string;
    engine: string;
    language: string;
    cookieEnabled: boolean;
    doNotTrack: boolean;
    vendor: string;
}

export interface ScreenInfo {
    width: number;
    height: number;
    pixelRatio: number;
}

export interface NetworkInfo {
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
    saveData?: boolean;
    type?: string;
    downlinkMax?: number;
}

export interface AccessibilityFeatures {
    highContrast: boolean;
    reducedMotion: boolean;
    screenReader: boolean;
    textSize: string | null;
    contrastPreference: ContrastPreference;
    colorBlindMode: ColorBlindMode;
    invertColors: boolean;
    reducedTransparency: boolean;
}

export interface HardwareCapabilities {
    camera: 'unknown' | 'available' | 'not-detected' | 'api-not-supported' | 'error';
    microphone: 'unknown' | 'available' | 'not-detected' | 'api-not-supported' | 'error';
    speaker: 'unknown' | 'available' | 'not-detected' | 'api-not-supported' | 'error';
    bluetooth: 'api-supported' | 'api-not-supported' | 'error' | 'unknown';
    usb: 'api-supported' | 'api-not-supported' | 'error' | 'unknown';
    nfc: 'api-supported' | 'api-not-supported' | 'error' | 'unknown';
}

export interface MediaCapabilities {
    videoCodecs: Array<{ codec: string; support: string }>;
    audioCodecs: Array<{ codec: string; support: string }>;
}

export interface GraphicsInfo {
    renderer: string | null;
    vendor: string | null;
    webGLVersion: string | null;
    maxTextureSize: number | null;
}

export interface FontAvailability {
    standard: string[];
    system: string[];
    web: string[];
}

export interface PerformanceMetrics {
    loadTime?: number;
    domContentLoaded?: number;
    firstPaint?: number;
    firstContentfulPaint?: number;
    ttfb?: number;
    domInteractive?: number;
    domComplete?: number;
}

export interface MemoryUsage {
    jsHeapSizeLimit: number;
    totalJSHeapSize: number;
    usedJSHeapSize: number;
}

export interface StorageUsage {
    localStorage: number;
    sessionStorage: number;
}

export interface CookieUsage {
    count: number;
    size: number;
}

export interface AnalyticsData {
    pageViews: number;
}

export interface BatteryInfo {
    level: number | null;
    charging: boolean | null;
}

export interface LocationInfo {
    latitude: number | null;
    longitude: number | null;
    accuracy: number | null;
}

export interface DeviceOrientation {
    alpha: number | null;
    beta: number | null;
    gamma: number | null;
}

export interface DeviceMotion {
    x: number | null;
    y: number | null;
    z: number | null;
    interval: number | null;
    acceleration: { x: number | null; y: number | null; z: number | null } | null;
    rotationRate: { alpha: number | null; beta: number | null; gamma: number | null } | null;
}

export interface FeatureSupport {
    webGL: boolean;
    webGL2: boolean;
    webWorkers: boolean;
    localStorage: boolean;
    sessionStorage: boolean;
    geolocation: boolean;
    webSockets: boolean;
    webRTC: boolean;
    touchEvents: boolean;
    clipboard: boolean;
    webP: boolean;
    webAssembly: boolean;
    indexedDB: boolean;
    serviceWorker: boolean;
}

export interface DeviceInspectorContextState {
    browserInfo: BrowserInfo | null;
    deviceType: DeviceType;
    screenInfo: ScreenInfo;
    networkInfo: NetworkInfo | null;
    hardwareCapabilities: HardwareCapabilities;
    accessibilityFeatures: AccessibilityFeatures;
    darkModePreference: boolean;
    colorGamut: ColorGamut;
    screenOrientation: Orientation;
    mediaCapabilities: MediaCapabilities;
    graphicsInfo: GraphicsInfo;
    fontAvailability: FontAvailability;
    vibrationSupport: boolean;
    pushNotificationSupport: boolean;
    performanceMetrics: PerformanceMetrics | null;
    performanceData: Record<string, number>;
    memoryUsage: MemoryUsage | null;
    storageUsage: StorageUsage | null;
    cookieUsage: CookieUsage | null;
    analyticsData: AnalyticsData;
    batteryInfo: BatteryInfo;
    locationInfo: LocationInfo;
    deviceOrientation: DeviceOrientation;
    deviceMotion: DeviceMotion;
    onlineStatus: boolean;
    languagePreference: string;
    deviceFingerprint: string | null;
    featureSupport: FeatureSupport;
    trackPageView: () => void;
    requestSensorPermission: () => Promise<boolean>;
}