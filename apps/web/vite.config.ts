import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Frontend gọi API qua cùng origin (/api) để cookie httpOnly hoạt động.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    // Trang antd render trong jsdom mất vài giây khi các file test chạy song song
    testTimeout: 15_000,
  },
});
