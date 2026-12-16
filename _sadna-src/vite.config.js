import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// דפי סדנת תותח AI והוובינר, באותה תבנית של אתרי המוצר (נהגון, שרגא, הפקון).
// בונה ל-dist ואז publish.mjs מעתיק אל /sadna/, /sadna/hatama/ ו-/webinar/ בשורש האתר.
// התמונות (צילומי מסך, לוגו) כבר נמצאות באתר, ולכן אין תיקיית public.
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'sadna/assets',
    rollupOptions: {
      input: {
        sadna: resolve(import.meta.dirname, 'sadna/index.html'),
        hatama: resolve(import.meta.dirname, 'sadna/hatama/index.html'),
        webinar: resolve(import.meta.dirname, 'webinar/index.html'),
        hatmaatAi: resolve(import.meta.dirname, 'hatmaat-ai/index.html'),
      },
    },
  },
});
