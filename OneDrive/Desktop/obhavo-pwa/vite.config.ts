import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.svg', 'icon-512.svg'],
      manifest: {
        name: 'HavoUZ — Ob-havo va Havo Sifati PWA',
        short_name: 'HavoUZ',
        description: 'Open-Meteo API asosida real vaqt ob-havo, havo sifati (AQI) va 3D globus ilovasi.',
        lang: 'uz',
        theme_color: '#0b1220',
        background_color: '#091224',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: '/icon-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,json}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/(api|air-quality-api|geocoding-api)\.open-meteo\.com\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'open-meteo-cache',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 6 },
              networkTimeoutSeconds: 8
            }
          }
        ]
      }
    })
  ]
});
