import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, process.cwd(), ''),
    ...process.env
  }

  if (env.NETLIFY === 'true') {
    let url

    try {
      url = new URL(env.VITE_API_BASE_URL)
    } catch {}

    if (
      !url ||
      url.protocol !== 'https:' ||
      url.pathname.replace(/\/$/, '') !== '/api' ||
      url.search ||
      url.hash ||
      url.username ||
      url.password
    ) {
      throw new Error(
        'Set VITE_API_BASE_URL to your HTTPS Railway URL ending in /api.'
      )
    }
  }

  const proxy = {
    '/api': {
      target: 'http://127.0.0.1:5001',
      changeOrigin: true
    },
    '/uploads': {
      target: 'http://127.0.0.1:5001',
      changeOrigin: true
    }
  }

  return {
    plugins: [react(), tailwindcss()],

    server: {
      host: '0.0.0.0',
      port: 5174,
      strictPort: true,
      proxy
    },

    preview: {
      proxy
    }
  }
})