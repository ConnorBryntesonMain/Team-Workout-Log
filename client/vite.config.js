import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The app calls /api on its own origin; in dev, forward that to the Express server.
  server: { proxy: { '/api': process.env.API_PROXY || 'http://localhost:3000' } },
  test: { environment: "jsdom" },
})
