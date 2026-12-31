import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({
  // Served from codebyc.com/rubix-solve/, so the files are uploaded in a folder of that name
  base: '/rubix-solve/',
  build: { outDir: 'dist/rubix-solve' },
  plugins: [
    react(),
    // Phones only allow camera access over HTTPS
    mode === 'phone' && basicSsl(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      manifest: {
        name: 'Rubik Solver',
        short_name: 'Rubik',
        description: "Take photos of a Rubik's cube and follow the steps to solve it.",
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#14161a',
        background_color: '#14161a',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
}))
