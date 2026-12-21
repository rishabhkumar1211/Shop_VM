import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const backend = env.VITE_MAGENTO_BACKEND_URL

  if (!backend) {
    console.warn(
      '[shop-vm] VITE_MAGENTO_BACKEND_URL is not set, so the GraphQL dev proxy is off.\n' +
      '[shop-vm] Copy client/.env.example to client/.env and fill it in.'
    )
  }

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
      proxy: backend
        ? {
            // Magento GraphQL. The app requests /index.php/graphql in both dev
            // and prod (no rewrite) because Apache currently ignores Magento's
            // .htaccess (AllowOverride None), so a plain /graphql is not routed.
            '/index.php/graphql': {
              target: backend,
              changeOrigin: true,
              // dev2.theloom.in is behind HTTP basic auth; without this the
              // proxy just gets nginx's 401.
              ...(env.VITE_MAGENTO_BASIC_AUTH ? { auth: env.VITE_MAGENTO_BASIC_AUTH } : {}),
            },
          }
        : undefined,
    },
  }
})
