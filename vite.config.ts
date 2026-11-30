import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  build: {
    license: { fileName: 'third-party-licenses.md' },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@dimforge/rapier3d-compat/')) return 'physics'
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      injectRegister: false,
      manifest: {
        id: '/',
        name: 'MasKurir: Life Simulator 3D',
        short_name: 'MasKurir',
        description: 'Dari Antar Paket, Jadi Bos Ekspedisi.',
        lang: 'id',
        start_url: '/',
        display: 'standalone',
        theme_color: '#141414',
        background_color: '#141414',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        clientsClaim: true,
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,png,svg,ico,glb,md,txt}'],
      },
    }),
  ],
})
