import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
    setupFiles: ['src/test/setup.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      // bootstrap code, generated migrations and test helpers
      exclude: ['src/main.ts', 'src/config/data-source.ts', 'src/migrations/**', 'src/test/**'],
    },
  },
  // SWC emits decorator metadata, which Nest's DI needs at test time
  plugins: [swc.vite({ module: { type: 'es6' } })],
});
