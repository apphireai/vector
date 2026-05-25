import { Hono } from 'hono'
import type { Env } from './types'
import { corsMiddleware } from './middleware/cors'
import { apiRouter } from './routes/api'
import { aiRouter } from './routes/ai'

const app = new Hono<{ Bindings: Env }>()

app.use('*', corsMiddleware)
app.get('/health', (c) => c.json({ ok: true, gateway: 'apphire-gateway' }))
app.route('/api', apiRouter)
app.route('/ai', aiRouter)
app.notFound((c) => c.json({ error: 'Not found' }, 404))

export default app
