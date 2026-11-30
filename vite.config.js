import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// In `npm run dev`, serve the AI function (api/ai.js) the way Vercel does in production.
function devApi() {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api/ai', async (req, res) => {
        const chunks = []
        for await (const c of req) chunks.push(c)
        const raw = Buffer.concat(chunks).toString('utf8')
        req.body = raw ? JSON.parse(raw) : {}
        res.status = (code) => { res.statusCode = code; return res }
        res.json = (obj) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)) }
        const { default: handler } = await server.ssrLoadModule('/api/ai.js')
        await handler(req, res)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Make ANTHROPIC_API_KEY etc. from a local .env file available to the dev AI function.
  Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ''), ...process.env })
  // Supabase settings: our own names, or the ones Vercel's Supabase integration adds automatically.
  // Only the public URL and public (anon/publishable) key are ever put into the website.
  const e = process.env
  const supaUrl = e.VITE_SUPABASE_URL || e.NEXT_PUBLIC_SUPABASE_URL || e.SUPABASE_URL || ''
  // New-style publishable keys first, so the old (legacy) keys can be switched off in Supabase.
  const supaKey = e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || e.SUPABASE_PUBLISHABLE_KEY
    || e.VITE_SUPABASE_ANON_KEY || e.NEXT_PUBLIC_SUPABASE_ANON_KEY || e.SUPABASE_ANON_KEY || ''
  return {
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supaUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supaKey),
      // Shown in the footer so you can tell which version is live (date and time it was built, UTC).
      __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ')),
    },
    base: './', // relative paths: works at a domain root (Vercel) and inside a sub-folder
    plugins: [react(), devApi()],
    build: {
      // Older iPhones/iPads need code compiled down, or they show a blank page.
      target: ['es2019', 'safari14', 'ios14', 'chrome87', 'firefox78', 'edge88'],
    },
  }
})
