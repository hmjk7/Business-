import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: '0.0.0.0' },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', css: false, fileParallelism: false, testTimeout: 15000, hookTimeout: 10000 },
  build: { chunkSizeWarningLimit: 700 },
});
