import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    proxy: {
      '/api/rooms': {
        target: 'http://127.0.0.1:4100',
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pwa-192x192.svg', 'pwa-512x512.svg'],
      manifest: {
        name: '吃啥? EatWhat 2.0 - 拯救選擇障礙的美食決策器',
        short_name: '吃啥 2.0',
        description: '專為手機打造的 Local-First 美食決策器，3 秒解決今天吃什麼！',
        theme_color: '#ff6433',
        background_color: '#0c0d11',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: '/pwa-192x192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' },
          { src: '/pwa-512x512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' },
          { src: '/pwa-512x512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 不把整套 tiles-v2 與 15 張高畫質世界觀大圖塞進初始 precache，改用執行期按需快取
        globPatterns: ['**/*.{js,css,html,svg,ico,woff,woff2}'],
        globIgnores: ['**/tiles-v2/**', '**/themes/**', '**/images/theme*/**'],
        runtimeCaching: [
          {
            // Geohash 瓦片與版本雜湊 (?v=hash) 命中率 >95%
            urlPattern: /\/tiles-v2\/gh\/.*\.json/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tiles-v2-geohash-cache',
              expiration: {
                maxEntries: 600,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // 遠端節慶皮膚設定檔與瓦片索引採用 StaleWhileRevalidate
            urlPattern: /\/(config\/season-theme|tiles-v2\/manifest\.min)\.json/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'eatwhat-v2-meta-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // 世界觀與節慶皮膚大圖按需快取
            urlPattern: /\/(themes|images\/theme\d+)\/.*\.(png|jpg|jpeg|webp|svg)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'eatwhat-v2-theme-assets',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-state': ['zustand', 'dexie', 'dexie-react-hooks'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
