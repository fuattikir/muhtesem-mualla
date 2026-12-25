import { defineConfig } from 'vite';
// base './' : oyun hem GitHub Pages alt klasöründe hem de başka bir adreste çalışsın.
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 2000 } });
