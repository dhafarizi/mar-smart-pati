import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const customCacheDir = (
  globalThis as { process?: { env?: Record<string, string | undefined> } }
).process?.env?.MARSMART_VITE_CACHE_DIR;

export default defineConfig({
  base: './',
  plugins: [react()],
  ...(customCacheDir ? { cacheDir: customCacheDir } : {}),
  resolve: {
    preserveSymlinks: true,
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (
            norm.includes('/node_modules/leaflet/') ||
            norm.includes('/node_modules/react-leaflet/') ||
            norm.includes('/node_modules/@react-leaflet/')
          ) {
            return 'vendor-leaflet';
          }
          if (norm.includes('/node_modules/recharts/') || norm.includes('/node_modules/d3-')) {
            return 'vendor-recharts';
          }
        },
      },
    },
  },
});
