import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Cross-origin isolation lets onnxruntime-web use SharedArrayBuffer and
// multi-threaded WASM. Model assets are served from this same origin
// (/models/), so COEP require-corp does not block them.
const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { headers: isolationHeaders },
  preview: { headers: isolationHeaders },
  build: {
    // The ONNX runtime ships large wasm chunks; keep them as separate assets
    // instead of inlining them into the main bundle.
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('onnxruntime-web') || id.includes('@imgly/background-removal')) {
            return 'background-removal';
          }
        },
      },
    },
  },
});
