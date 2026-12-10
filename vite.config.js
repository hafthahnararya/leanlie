import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const ACCOUNTS_CSV = path.resolve('data/accounts.csv')
const MAX_CSV_BYTES = 1_000_000

// Dev-only: the app POSTs its account list here (src/lib/accounts.js) and we save it as
// data/accounts.csv, so there is a file copy next to the localStorage one.
// A browser page can't write files on its own; the dev server does it for the page.
function accountsCsvFile() {
  return {
    name: 'leanlie-accounts-csv',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/accounts-csv', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        let body = ''
        req.setEncoding('utf8')
        req.on('data', (chunk) => {
          body += chunk
          if (body.length > MAX_CSV_BYTES) req.destroy()
        })
        req.on('end', () => {
          fs.mkdirSync(path.dirname(ACCOUNTS_CSV), { recursive: true })
          fs.writeFileSync(ACCOUNTS_CSV, body)
          res.statusCode = 204
          res.end()
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), accountsCsvFile()],
  server: {
    // Writing the CSV shouldn't make the page reload.
    // Only the root data/ folder (the accounts CSV), not src/data.
    watch: { ignored: (file) => path.resolve(file).startsWith(path.resolve('data') + path.sep) },
  },
})
