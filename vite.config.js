import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import oxlint from 'vite-plugin-oxlint'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    oxlint(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Line to Online (LTO)',
        short_name: 'LTO',
        description:
          'Real-time cafeteria ordering for Central Philippine University. Skip the line. Order ahead.',
        theme_color: '#DE6E27',
        background_color: '#FBF8EF',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache the app shell only. Supabase requests are cross-origin and
        // are not cached, so menu availability and order status stay live.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,otf,woff2}'],
        globIgnores: ['lto-logo.png'],
        // Shows pushed alerts while the app is closed.
        importScripts: ['push-sw.js'],
      },
    }),
  ],
})
