
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sentryVitePlugin } from '@sentry/vite-plugin'

export default defineConfig({
  plugins: [
    react(),
    sentryVitePlugin({
      authToken: process.env.SENTRY_AUTH_TOKEN,
      org: process.env.SENTRY_ORG || 'example',
      project: process.env.SENTRY_PROJECT || 'frontend',
      disable: !process.env.SENTRY_AUTH_TOKEN,
    })
  ]
})
