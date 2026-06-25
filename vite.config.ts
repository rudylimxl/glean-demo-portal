import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gleanTarget =
    env.VITE_GLEAN_SERVER_URL || 'https://rudyonboarding-be.glean.com'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/glean-api': {
          target: gleanTarget.replace(/\/+$/, ''),
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/glean-api/, '') || '/',
        },
      },
    },
  }
})
