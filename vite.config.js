import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'

const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = repo && !repo.toLowerCase().endsWith('.github.io') ? `/${repo}/` : '/'

// Stamp the service-worker cache name per build so each deploy refreshes the offline cache.
const stampServiceWorker = () => ({
  name: 'stamp-sw',
  apply: 'build',
  closeBundle() {
    const file = 'dist/sw.js'
    writeFileSync(file, readFileSync(file, 'utf8').replace(/prayerhub-v\d+/, `prayerhub-${Date.now().toString(36)}`))
  },
})

export default defineConfig({
  base,
  plugins: [react(), stampServiceWorker()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
  }
})
