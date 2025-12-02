import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { copyFileSync, cpSync, mkdirSync } from 'fs'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-public-assets',
      closeBundle() {
        try {
          // Copy _redirects for Netlify
          copyFileSync('_redirects', 'dist/_redirects')
          console.log('✓ _redirects file copied to dist/')
          
          // Copy datasets folder to dist
          mkdirSync('dist/datasets', { recursive: true })
          cpSync('datasets', 'dist/datasets', { recursive: true })
          console.log('✓ datasets folder copied to dist/')
        } catch (err) {
          console.warn('Error copying assets:', err.message)
        }
      }
    }
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true
  },
  // Ensure datasets are served in development
  publicDir: 'public'
})

