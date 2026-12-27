import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Project page (wordups.github.io/PCIComplianceTracker/), so assets need the base path.
export default defineConfig({
  base: '/PCIComplianceTracker/',
  // The claude.ai preview is one file, so nothing can load on demand.
  build: process.env.VITE_PREVIEW ? { rollupOptions: { output: { inlineDynamicImports: true } } } : {},
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
});
