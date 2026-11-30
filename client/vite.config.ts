import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

const apiTarget = process.env.API_URL ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/sw',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}', '**/ubuntu-latin-*.woff2'],
      },
      manifest: {
        name: 'RSS Reader',
        short_name: 'RSS Reader',
        description: 'A PWA which organizes your RSS sources.',
        lang: 'en',
        start_url: '/',
        display: 'standalone',
        theme_color: '#58355e',
        background_color: '#58355e',
        icons: [
          { src: '/images/logo-192x192.png', type: 'image/png', sizes: '192x192' },
          { src: '/images/logo-512x512.png', type: 'image/png', sizes: '512x512' },
        ],
      },
    }),
  ],
  css: {
    preprocessorOptions: {
      scss: {
        // Bootstrap 5 still uses @import and global Sass functions
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
  server: {
    proxy: {
      '/api': apiTarget,
      '/openapi': apiTarget,
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    css: false,
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      // entry point, service worker wiring (needs a real browser) and test helpers
      exclude: ['src/main.tsx', 'src/sw/sw.ts', 'src/test/**'],
    },
  },
});
