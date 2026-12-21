import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const backend = env.VITE_MAGENTO_BACKEND_URL

  return {
    // Served from a subfolder: https://dev2.theloom.in/shop-vm/
    base: env.VITE_BASE_PATH || '/shop-vm/',
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
      proxy: {
        // Magento GraphQL. Rewritten to /index.php/graphql because Apache
        // currently ignores Magento's .htaccess (AllowOverride None).
        '/graphql': {
          target: backend,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/graphql/, '/index.php/graphql'),
        },
      },
    },
  }
})
