import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development the React dev server runs on :5173 and proxies any
// /api request to the Node backend on :4000.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
