import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
const API_URL = (process.env.VITE_API_BASE_URL || loadEnv('production', process.cwd(), 'VITE_').VITE_API_BASE_URL || 'https://api.zyratechhub.com/api').trim()
console.log('[vite.config] API =', API_URL, '| env =', process.env.VITE_API_BASE_URL)
// Google Analytics 4 (C-048): set VITE_GA_MEASUREMENT_ID on the Amplify branch; empty = no tracking
const GA_ID = (process.env.VITE_GA_MEASUREMENT_ID || loadEnv('production', process.cwd(), 'VITE_').VITE_GA_MEASUREMENT_ID || '').trim()

export default defineConfig(({ command }) => ({
  // Production builds drop console.log/info/debug: they printed visitors' emails, phone numbers and
  // payment details in the browser console (C-062). Warnings and errors stay.
  esbuild: command === 'build' ? { pure: ['console.log', 'console.info', 'console.debug'] } : undefined,
  define: { __API_BASE_URL__: JSON.stringify(API_URL), __GA_MEASUREMENT_ID__: JSON.stringify(GA_ID) }, // api.js; utils/analytics.js
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://api.zyratechhub.com',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    // Enable source maps for better debugging in production
    sourcemap: false,
    // Optimize chunk size
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'framer-motion': ['framer-motion'],
          'icons': ['lucide-react'],
        },
        // Cache-bust strategy for images
        entryFileNames: 'js/[name]-[hash].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames({ name }) {
          if (/\.(gif|jpe?g|png|svg)$/.test(name ?? '')) {
            return 'images/[name]-[hash][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
    // Set chunk size warning limit
    chunkSizeWarningLimit: 1000,
    // Image optimization settings
    assetsInlineLimit: 4096, // Inline images smaller than 4KB
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'framer-motion', 'lucide-react'],
  },
}))
