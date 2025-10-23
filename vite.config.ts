import { aimpactEditorPlugin } from "./aimpactEditorPlugin.js";
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
export default defineConfig({
  plugins: [react(), nodePolyfills({
    include: ['buffer', 'process'],
    globals: {
      Buffer: true,
      process: true
    }
  }), aimpactEditorPlugin()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  },
  define: {
    'process.env': {}
  }
});