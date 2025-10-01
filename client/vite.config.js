import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Proxying API requests to the backend server
      // Any request starting with '/api' will be forwarded to http://localhost:5000
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true, // Recommended for virtual hosted sites
        secure: false, // Don't verify SSL certs if the backend is not HTTPS
      },
    },
  },
  resolve: {
    alias: {
      // Alias for easier imports
      '@': path.resolve(__dirname, './src'),
    },
  },
});
