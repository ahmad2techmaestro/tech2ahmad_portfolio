import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
const root = path.resolve(__dirname, '..');
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@content': path.join(root, 'content'), '@shared': path.join(root, 'shared') } },
  server: { port: 5173, fs: { allow: [root] }, proxy: { '/api': 'http://localhost:5000' } },
  build: { chunkSizeWarningLimit: 1200 }
});
