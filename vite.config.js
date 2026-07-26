import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  /* The SSR bundle must not copy public/ — those assets are already emitted by
     the client build, and dist/server is what gets bundled into the serverless
     function. Without this the lambda ships ~28 MB of product PNGs. */
  publicDir: isSsrBuild ? false : 'public',
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000'
    }
  },
  build: {
    outDir: isSsrBuild ? 'dist/server' : 'dist/client',
    sourcemap: false,
    emptyOutDir: true
  }
}));
