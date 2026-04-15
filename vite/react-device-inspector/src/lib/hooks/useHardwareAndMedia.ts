import {useEffect, useState} from 'react';
import type {FontAvailability, GraphicsInfo, HardwareCapabilities, MediaCapabilities} from '../types';

export const useHardwareAndMedia = () => {
    const isBrowser = typeof window !== 'undefined';

    const [hardwareCapabilities, setHardwareCapabilities] = useState<HardwareCapabilities>({
        camera: 'unknown', microphone: 'unknown', speaker: 'unknown',
        bluetooth: 'unknown', usb: 'unknown', nfc: 'unknown'
    });

    const [mediaCapabilities, setMediaCapabilities] = useState<MediaCapabilities>({
        videoCodecs: [], audioCodecs: []
    });

    const [graphicsInfo, setGraphicsInfo] = useState<GraphicsInfo>({
        renderer: null, vendor: null, webGLVersion: null, maxTextureSize: null
    });

    const [fontAvailability, setFontAvailability] = useState<FontAvailability>({
        standard: [], system: [], web: []
    });

    // Initialize to prevent cascading renders
    const [vibrationSupport] = useState<boolean>(() => {
        return isBrowser && 'vibrate' in navigator;
    });

    const [pushNotificationSupport] = useState<boolean>(() => {
        return isBrowser && 'Notification' in window && 'serviceWorker' in navigator;
    });

    useEffect(() => {
        if (!isBrowser) return;
        let isMounted = true;

        const detectHardware = async () => {
            let camera: HardwareCapabilities['camera'] = 'unknown';
            let mic: HardwareCapabilities['microphone'] = 'unknown';
            let speaker: HardwareCapabilities['speaker'] = 'unknown';

            if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
                try {
                    const devices = await navigator.mediaDevices.enumerateDevices();
                    camera = devices.some(d => d.kind === 'videoinput') ? 'available' : 'not-detected';
                    mic = devices.some(d => d.kind === 'audioinput') ? 'available' : 'not-detected';
                    speaker = devices.some(d => d.kind === 'audiooutput') ? 'available' : 'not-detected';
                } catch {
                    camera = 'error';
                    mic = 'error';
                    speaker = 'error';
                }
            } else {
                camera = 'api-not-supported';
                mic = 'api-not-supported';
                speaker = 'api-not-supported';
            }

            // @ts-expect-error - Experimental APIs
            const bluetooth = navigator.bluetooth ? 'api-supported' : 'api-not-supported';
            // @ts-expect-error - Experimental APIs
            const usb = navigator.usb ? 'api-supported' : 'api-not-supported';
            // @ts-expect-error - Experimental APIs
            const nfc = navigator.nfc ? 'api-supported' : 'api-not-supported';

            if (isMounted) {
                setHardwareCapabilities({camera, microphone: mic, speaker, bluetooth, usb, nfc});
            }
        };

        const detectMedia = () => {
            const videoTypes = [
                {codec: 'h264', type: 'video/mp4; codecs="avc1.42E01E"'},
                {codec: 'h265', type: 'video/mp4; codecs="hev1.1.6.L93.B0"'},
                {codec: 'vp8', type: 'video/webm; codecs="vp8"'},
                {codec: 'vp9', type: 'video/webm; codecs="vp9"'},
                {codec: 'av1', type: 'video/mp4; codecs="av01.0.05M.08"'},
            ];
            const audioTypes = [
                {codec: 'aac', type: 'audio/mp4; codecs="mp4a.40.2"'},
                {codec: 'opus', type: 'audio/ogg; codecs="opus"'},
                {codec: 'vorbis', type: 'audio/ogg; codecs="vorbis"'},
                {codec: 'mp3', type: 'audio/mpeg'},
                {codec: 'flac', type: 'audio/flac'},
            ];

            const vElement = document.createElement('video');
            const aElement = document.createElement('audio');

            const videoCodecs = videoTypes
                .map(v => ({codec: v.codec, support: vElement.canPlayType(v.type)}))
                .filter(v => v.support !== '')
                .map(v => ({codec: v.codec, support: v.support === 'probably' ? 'full' : 'partial'}));

            const audioCodecs = audioTypes
                .map(a => ({codec: a.codec, support: aElement.canPlayType(a.type)}))
                .filter(a => a.support !== '')
                .map(a => ({codec: a.codec, support: a.support === 'probably' ? 'full' : 'partial'}));

            if (isMounted) setMediaCapabilities({videoCodecs, audioCodecs});
        };

        const detectGraphics = () => {
            try {
                const canvas = document.createElement('canvas');
                const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
                if (!gl) return;

                const webglContext = gl as WebGLRenderingContext;
                const debugInfo = webglContext.getExtension('WEBGL_debug_renderer_info');

                let renderer = 'Unknown';
                let vendor = 'Unknown';

                if (debugInfo) {
                    renderer = webglContext.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
                    vendor = webglContext.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
                }

                const webGLVersion = window.WebGL2RenderingContext && document.createElement('canvas').getContext('webgl2') ? '2.0' : '1.0';
                const maxTextureSize = webglContext.getParameter(webglContext.MAX_TEXTURE_SIZE);

                if (isMounted) {
                    setGraphicsInfo({renderer, vendor, webGLVersion, maxTextureSize});
                }
            } catch {
                // Silently fail
            }
        };

        detectHardware();
        detectMedia();
        detectGraphics();

        const detectFonts = () => {
            const fontsToTest = [
                'Arial', 'Calibri', 'Cambria', 'Comic Sans MS', 'Courier New', 'Georgia',
                'Helvetica', 'Impact', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana',
                'Apple Color Emoji', 'Helvetica Neue', 'Menlo', 'San Francisco', 'SF Pro',
                'DejaVu Sans', 'DejaVu Sans Mono', 'DejaVu Serif', 'Liberation Sans', 'Ubuntu',
                'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Noto Sans', 'Source Sans Pro'
            ];
            const baseFonts = ['monospace', 'sans-serif', 'serif'];
            const testString = 'mmmmmmmmmmlli';
            const testSize = '72px';
            const available: string[] = [];

            const span = document.createElement('span');
            span.style.position = 'absolute';
            span.style.left = '-9999px';
            span.style.fontSize = testSize;
            span.innerHTML = testString;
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

            if (isMounted) {
                setFontAvailability({
                    standard: available,
                    system: available.filter(f => !['Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Noto Sans', 'Source Sans Pro'].includes(f)),
                    web: available.filter(f => ['Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Noto Sans', 'Source Sans Pro'].includes(f))
                });
            }
        };

        if (document.readyState === 'complete') {
            setTimeout(detectFonts, 100);
        } else {
            window.addEventListener('load', detectFonts);
        }

        return () => {
            isMounted = false;
            window.removeEventListener('load', detectFonts);
        };
    }, [isBrowser]);

    return {
        hardwareCapabilities,
        mediaCapabilities,
        graphicsInfo,
        fontAvailability,
        vibrationSupport,
        pushNotificationSupport
    };
};