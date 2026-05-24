import { Hono } from 'hono'
import { cors } from 'hono/cors'

interface Env {
  BACKEND_API_URL: string
  BACKEND_AI_URL: string
  ALLOWED_ORIGIN: string
}

const app = new Hono<{ Bindings: Env }>()

// CORS — allow the Apphire frontend
app.use('*', async (c, next) => {
  const origin = c.req.header('Origin') ?? ''
  const allowed = c.env.ALLOWED_ORIGIN
  if (origin === allowed || allowed === '*') {
    c.header('Access-Control-Allow-Origin', origin)
    c.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
    c.header('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    c.header('Access-Control-Max-Age', '86400')
  }
  if (c.req.method === 'OPTIONS') return c.text('', 204)
  await next()
})

// Health check — the Worker itself
app.get('/health', (c) => c.json({ ok: true, gateway: 'apphire-gateway' }))

// Proxy /api/* → apphire-api
app.all('/api/*', async (c) => {
  const url = new URL(c.req.url)
  const target = `${c.env.BACKEND_API_URL}${url.pathname}${url.search}`

  const res = await fetch(target, {
    method: c.req.method,
    headers: c.req.raw.headers,
    body: ['GET', 'HEAD'].includes(c.req.method) ? undefined : c.req.raw.body,
  })

  return new Response(res.body, {
    status: res.status,
    headers: res.headers,
  })
})

// Proxy /ai/* → apphire-ai
app.all('/ai/*', async (c) => {
  const url = new URL(c.req.url)
  const target = `${c.env.BACKEND_AI_URL}${url.pathname}${url.search}`

  const res = await fetch(target, {
    method: c.req.method,
    headers: c.req.raw.headers,
    body: ['GET', 'HEAD'].includes(c.req.method) ? undefined : c.req.raw.body,
  })

  return new Response(res.body, {
    status: res.status,
    headers: res.headers,
  })
})

app.notFound((c) => c.json({ error: 'Not found' }, 404))

export default app
