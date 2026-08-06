import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // during local dev, calls to /api/* on the frontend port get
      // forwarded to the backend, avoiding CORS friction
      '/api': 'http://localhost:5000',
    },
  },
});
