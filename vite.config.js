import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      // Anchored so it rewrites the bare specifier only, leaving `three/tsl`
      // and `three/examples/*` alone. See src/three-webgpu.js.
      {
        find: /^three$/,
        replacement: fileURLToPath(new URL('./src/three-webgpu.js', import.meta.url)),
      },
    ],
    dedupe: ['react', 'react-dom'],
  },
  build: {
    // three is split out of the initial load in Hero.jsx, so the warning isn't useful.
    chunkSizeWarningLimit: 1600,
    // Without targets the CSS minifier drops `backdrop-filter` for the -webkit-
    // alias alone, silently killing the navbar blur in Chrome.
    cssTarget: ['chrome111', 'edge111', 'firefox121', 'safari16.4'],
  },
  server: { port: 5173 },
})
