import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    plugins: [react()],
    // Use relative paths for assets (required for VS Code webview)
    base: './',
    resolve: {
        alias: {
            // Map workspace package to source for development
            '@lexis/shared-types': path.resolve(__dirname, '../packages/shared-types/src/index.ts')
        }
    },
    build: {
        outDir: '../dist/webview-ui',
        emptyOutDir: true,
        rollupOptions: {
            output: {
                entryFileNames: 'index.js',
                chunkFileNames: 'index.js',
                assetFileNames: 'index.[ext]'
            }
        }
    }
});
