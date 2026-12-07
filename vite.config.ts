/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
    plugins: [
        react(),
        dts({
            tsconfigPath: './tsconfig.app.json',
            include: ['src/lib'],
            exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
        })
    ],
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./src/setupTests.ts'],
        include: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
    build: {
        copyPublicDir: false,
        lib: {
            entry: {
                index: resolve(__dirname, 'src/lib/index.tsx'),
                hooks: resolve(__dirname, 'src/lib/hooks/index.ts'),
            },
            name: 'ReactDeviceInspector',
            formats: ['es', 'cjs'],
            fileName: (format: string, entryName: string) =>
                `${entryName}.${format === 'es' ? 'mjs' : 'cjs'}`,
        },
        rollupOptions: {
            external: ['react', 'react-dom', 'react/jsx-runtime', 'ua-parser-js'],
            output: {
                globals: {
                    react: 'React',
                    'react-dom': 'ReactDOM',
                },
            },
        },
    },
});