import { Hono } from 'hono'
import { logger } from 'hono/logger'
import type { Env } from './types'
import { corsMiddleware } from './middleware/cors'
import { apiRouter } from './routes/api'
import { aiRouter } from './routes/ai'

const app = new Hono<{ Bindings: Env }>()

// Global Middlewares
app.use('*', logger())
app.use('*', corsMiddleware)

// Health check aggregator
app.get('/health', async (c) => {
  const checkService = async (baseUrl: string) => {
    try {
      const start = Date.now()
      const res = await fetch(`${baseUrl.replace(/\/$/, '')}/health`, { 
        // 3 second timeout for health check
        signal: AbortSignal.timeout(3000) 
      })
      
      return { 
        status: res.status === 200 ? 'healthy' : 'unhealthy', 
        latencyMs: Date.now() - start 
      }
    } catch (e: any) {
      return { status: 'unreachable', error: e.message || String(e) }
    }
  }

  const [apiHealth, aiHealth] = await Promise.all([
    checkService(c.env.BACKEND_API_URL),
    checkService(c.env.BACKEND_AI_URL)
  ])

  const overallHealthy = apiHealth.status === 'healthy' && aiHealth.status === 'healthy'
  
  return c.json({
    status: overallHealthy ? 'healthy' : 'degraded',
    gateway: 'apphire-gateway',
    timestamp: new Date().toISOString(),
    services: {
      api: apiHealth,
      ai: aiHealth
    }
  }, overallHealthy ? 200 : 503)
})

// Route mounting
app.route('/api', apiRouter)
app.route('/ai', aiRouter)
app.route('/trigger', aiRouter) // Proxy `/trigger` routes directly to the AI router

// Global Error Handler
app.onError((err, c) => {
  console.error('Unhandled Gateway Exception:', err)
  // Re-enable CORS headers on 500 error response so client can read it
  return c.json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred in the gateway.'
  }, 500)
})

// Fallback Not Found handler
app.notFound((c) => c.json({ error: 'Not Found', path: c.req.path }, 404))

export default app
