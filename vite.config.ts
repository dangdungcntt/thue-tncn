import path from 'node:path'
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [vue(), tailwindcss()],
    build: {
        // Preserve the browser target used by the previous Vite release.
        target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    },
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, 'src'),
        },
    },
});
