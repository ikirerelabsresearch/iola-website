import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  define: { __BUILD_YEAR__: new Date().getUTCFullYear() },
  plugins: [react(), tailwindcss()],
  build: {
    // One style sheet for the site: a built page must look right before its script has loaded.
    cssCodeSplit: false,
    // Fonts stay files, so a visitor only downloads the alphabets a page uses.
    assetsInlineLimit: file => (/\.woff2?$/.test(file) ? false : undefined),
    manifest: true,
    chunkSizeWarningLimit: 1100,
  },
  server: {
    watch: {
      ignored: ['**/old-site/**'],
    },
  },
  optimizeDeps: {
    exclude: [],
    entries: ['src/**/*.{ts,tsx}'],
  },
  ssr: {
    noExternal: ['react-router'],
  },
})
