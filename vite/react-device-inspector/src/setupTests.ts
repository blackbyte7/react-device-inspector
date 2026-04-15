import '@testing-library/jest-dom';
import { vi } from 'vitest';

// 1. Mock matchMedia for dark mode and accessibility feature detection
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// 2. Mock Canvas APIs to prevent JSDOM crashes
// This allows our WebGL, Graphics, and WebP detection logic to fail gracefully
HTMLCanvasElement.prototype.getContext = vi.fn(() => {
    // Return a basic mock object so feature detection doesn't throw a null reference error
    return {
        getExtension: vi.fn(() => null),
        getParameter: vi.fn(() => null),
    } as unknown as RenderingContext;
}) as unknown as typeof HTMLCanvasElement.prototype.getContext;

// Mock toDataURL used by WebP feature detection
HTMLCanvasElement.prototype.toDataURL = vi.fn(() => '') as unknown as typeof HTMLCanvasElement.prototype.toDataURL;