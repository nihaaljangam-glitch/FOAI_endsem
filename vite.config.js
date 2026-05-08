import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/iss-now': {
        target: 'http://api.open-notify.org/iss-now.json',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/iss-now/, ''),
      },
      '/api/astros': {
        target: 'http://api.open-notify.org/astros.json',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/astros/, ''),
      },
      // Note: /api/chat will still fail locally unless you run the vercel dev server
    }
  }
})
