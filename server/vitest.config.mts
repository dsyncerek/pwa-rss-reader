import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
  },
  // SWC emits decorator metadata, which Nest's DI needs at test time
  plugins: [swc.vite({ module: { type: 'es6' } })],
});
