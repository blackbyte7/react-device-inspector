import { useEffect, useState } from 'react';
import { logger } from '../utils/logger';
import { getCachedOrFetch } from '../utils/cache';
import type { FontAvailability, GraphicsInfo, HardwareCapabilities, MediaCapabilities } from '../types';

export const inspectGraphicsCapabilities = (): GraphicsInfo & { webGL: boolean; webGL2: boolean } => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return { renderer: null, vendor: null, webGLVersion: null, maxTextureSize: null, webGL: false, webGL2: false };
    }

    try {
        const canvas = document.createElement('canvas');
        let gl2: WebGL2RenderingContext | null = null;
        let gl1: WebGLRenderingContext | null = null;

        if (window.WebGL2RenderingContext) {
            gl2 = canvas.getContext('webgl2') as WebGL2RenderingContext | null;
        }
        if (!gl2 && window.WebGLRenderingContext) {
            gl1 = (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
        }

        const activeGl = gl2 || gl1;
        if (!activeGl) {
            return { renderer: null, vendor: null, webGLVersion: null, maxTextureSize: null, webGL: false, webGL2: false };
        }

        const debugInfo = activeGl.getExtension('WEBGL_debug_renderer_info');
        let renderer = 'Unknown';
        let vendor = 'Unknown';

        if (debugInfo) {
            renderer = activeGl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || 'Unknown';
            vendor = activeGl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || 'Unknown';
        }

        const maxTextureSize = activeGl.getParameter(activeGl.MAX_TEXTURE_SIZE) ?? null;
        const webGL2 = Boolean(gl2);
        const webGLVersion = webGL2 ? '2.0' : '1.0';

        // Release the WebGL context immediately to avoid exhausting browser limits
        const loseContextExt = activeGl.getExtension('WEBGL_lose_context');
        if (loseContextExt && typeof loseContextExt.loseContext === 'function') {
            loseContextExt.loseContext();
        }

        return {
            renderer,
            vendor,
            webGLVersion,
            maxTextureSize,
            webGL: true,
            webGL2,
        };
    } catch {
        return { renderer: null, vendor: null, webGLVersion: null, maxTextureSize: null, webGL: false, webGL2: false };
    }
};

export const useHardwareAndMedia = () => {
    const isBrowser = typeof window !== 'undefined';

    const [hardwareCapabilities, setHardwareCapabilities] = useState<HardwareCapabilities>({
        camera: 'unknown',
        microphone: 'unknown',
        speaker: 'unknown',
        bluetooth: 'unknown',
        usb: 'unknown',
        nfc: 'unknown',
    });

    const [mediaCapabilities, setMediaCapabilities] = useState<MediaCapabilities>({
        videoCodecs: [],
        audioCodecs: [],
    });

    const [graphicsInfo, setGraphicsInfo] = useState<GraphicsInfo>({
        renderer: null,
        vendor: null,
        webGLVersion: null,
        maxTextureSize: null,
    });

    const [fontAvailability, setFontAvailability] = useState<FontAvailability>({
        standard: [],
        system: [],
        web: [],
    });

    // Initialize to prevent cascading renders
    const [vibrationSupport] = useState<boolean>(() => isBrowser && 'vibrate' in navigator);
    const [pushNotificationSupport] = useState<boolean>(
        () => isBrowser && 'Notification' in window && 'serviceWorker' in navigator
    );

    useEffect(() => {
        if (!isBrowser) return;
        let isMounted = true;
        let fontTimerId: number | undefined;

        const loadCachedData = async () => {
            // 1. Fetch Hardware
            const hardware = await getCachedOrFetch<HardwareCapabilities>('hardware', async () => {
                let camera: HardwareCapabilities['camera'] = 'unknown';
                let mic: HardwareCapabilities['microphone'] = 'unknown';
                let speaker: HardwareCapabilities['speaker'] = 'unknown';

                if (navigator.mediaDevices && typeof navigator.mediaDevices.enumerateDevices === 'function') {
                    try {
                        const devices = await navigator.mediaDevices.enumerateDevices();
                        camera = devices.some(d => d.kind === 'videoinput') ? 'available' : 'not-detected';
                        mic = devices.some(d => d.kind === 'audioinput') ? 'available' : 'not-detected';
                        speaker = devices.some(d => d.kind === 'audiooutput') ? 'available' : 'not-detected';
                    } catch (error) {
                        logger.warn('Error enumerating hardware devices', error);
                        camera = 'error';
                        mic = 'error';
                        speaker = 'error';
                    }
                } else {
                    camera = 'api-not-supported';
                    mic = 'api-not-supported';
                    speaker = 'api-not-supported';
                }

                const nav = navigator as Navigator & {
                    bluetooth?: unknown;
                    usb?: unknown;
                    nfc?: unknown;
                };

                const bluetooth = nav.bluetooth ? 'api-supported' : 'api-not-supported';
                const usb = nav.usb ? 'api-supported' : 'api-not-supported';
                const nfc = nav.nfc ? 'api-supported' : 'api-not-supported';

                return { camera, microphone: mic, speaker, bluetooth, usb, nfc };
            });

            if (isMounted && hardware) setHardwareCapabilities(hardware);

            // 2. Fetch Media
            const media = await getCachedOrFetch<MediaCapabilities>('media', () => {
                const videoTypes = [
                    { codec: 'h264', type: 'video/mp4; codecs="avc1.42E01E"' },
                    { codec: 'h265', type: 'video/mp4; codecs="hev1.1.6.L93.B0"' },
                    { codec: 'vp8', type: 'video/webm; codecs="vp8"' },
                    { codec: 'vp9', type: 'video/webm; codecs="vp9"' },
                    { codec: 'av1', type: 'video/mp4; codecs="av01.0.05M.08"' },
                ];
                const audioTypes = [
                    { codec: 'aac', type: 'audio/mp4; codecs="mp4a.40.2"' },
                    { codec: 'opus', type: 'audio/ogg; codecs="opus"' },
                    { codec: 'vorbis', type: 'audio/ogg; codecs="vorbis"' },
                    { codec: 'mp3', type: 'audio/mpeg' },
                    { codec: 'flac', type: 'audio/flac' },
                ];

                const vElement = document.createElement('video');
                const aElement = document.createElement('audio');

                const videoCodecs = videoTypes
                    .map(v => ({ codec: v.codec, support: vElement.canPlayType ? vElement.canPlayType(v.type) : '' }))
                    .filter(v => v.support !== '')
                    .map(v => ({ codec: v.codec, support: v.support === 'probably' ? 'full' : 'partial' }));

                const audioCodecs = audioTypes
                    .map(a => ({ codec: a.codec, support: aElement.canPlayType ? aElement.canPlayType(a.type) : '' }))
                    .filter(a => a.support !== '')
                    .map(a => ({ codec: a.codec, support: a.support === 'probably' ? 'full' : 'partial' }));

                return { videoCodecs, audioCodecs };
            });

            if (isMounted && media) setMediaCapabilities(media);

            // 3. Fetch Graphics (Shared with useSystemFeatures to avoid extra WebGL contexts)
            const graphics = await getCachedOrFetch('graphics', inspectGraphicsCapabilities);

            if (isMounted && graphics) {
                setGraphicsInfo({
                    renderer: graphics.renderer,
                    vendor: graphics.vendor,
                    webGLVersion: graphics.webGLVersion,
                    maxTextureSize: graphics.maxTextureSize,
                });
            }
        };

        loadCachedData();

        // 4. Delayed Font Detections
        const loadFonts = async () => {
            const fonts = await getCachedOrFetch<FontAvailability>('fonts', () => {
                const fontsToTest = [
                    'Arial', 'Calibri', 'Cambria', 'Comic Sans MS', 'Courier New', 'Georgia',
                    'Helvetica', 'Impact', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana',
                    'Apple Color Emoji', 'Helvetica Neue', 'Menlo', 'San Francisco', 'SF Pro',
                    'DejaVu Sans', 'DejaVu Sans Mono', 'DejaVu Serif', 'Liberation Sans', 'Ubuntu',
                    'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Noto Sans', 'Source Sans Pro',
                ];
                const webFontNames = new Set(['Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Noto Sans', 'Source Sans Pro']);
                const available: string[] = [];

                // Fast path: Use CSS Font Loading API if supported (avoids DOM layout thrashing)
                if (typeof document.fonts?.check === 'function') {
                    for (const font of fontsToTest) {
                        try {
                            if (document.fonts.check(`12px "${font}"`)) {
                                available.push(font);
                            }
                        } catch {
                            // Ignore malformed font check errors
                        }
                    }
                } else if (document.body) {
                    const baseFonts = ['monospace', 'sans-serif', 'serif'];
                    const testString = 'mmmmmmmmmmlli';
                    const testSize = '72px';

                    const span = document.createElement('span');
                    span.style.position = 'absolute';
                    span.style.left = '-9999px';
                    span.style.visibility = 'hidden';
                    span.style.fontSize = testSize;
                    span.textContent = testString;
                    document.body.appendChild(span);

                    const defaultWidths: Record<string, number> = {};
                    for (const baseFont of baseFonts) {
                        span.style.fontFamily = baseFont;
                        defaultWidths[baseFont] = span.offsetWidth;
                    }

                    for (const font of fontsToTest) {
                        let detected = false;
                        for (const baseFont of baseFonts) {
                            span.style.fontFamily = `'${font}', ${baseFont}`;
                            if (span.offsetWidth !== defaultWidths[baseFont]) {
                                detected = true;
                                break;
                            }
                        }
                        if (detected) available.push(font);
                    }

                    document.body.removeChild(span);
                }

                return {
                    standard: available,
                    system: available.filter(f => !webFontNames.has(f)),
                    web: available.filter(f => webFontNames.has(f)),
                };
            });

            if (isMounted && fonts) setFontAvailability(fonts);
        };

        if (document.readyState === 'complete') {
            fontTimerId = window.setTimeout(loadFonts, 100);
        } else {
            window.addEventListener('load', loadFonts);
        }

        return () => {
            isMounted = false;
            if (fontTimerId !== undefined) {
                clearTimeout(fontTimerId);
            }
            window.removeEventListener('load', loadFonts);
        };
    }, [isBrowser]);

    return {
        hardwareCapabilities,
        mediaCapabilities,
        graphicsInfo,
        fontAvailability,
        vibrationSupport,
        pushNotificationSupport,
    };
};