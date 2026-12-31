import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages serverer appen fra https://<bruker>.github.io/kokeboka/
const base = '/kokeboka/'

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,jpg,jpeg,woff2}'] },
      manifest: {
        id: base,
        name: 'Kokeboka',
        short_name: 'Kokeboka',
        description: 'Oppskrifter med mengder som regnes om for deg.',
        lang: 'nb',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#12382f',
        theme_color: '#12382f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
