import type { MiddlewareHandler } from 'hono'
import type { Env } from '../types'

export const corsMiddleware: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  const origin = c.req.header('Origin') ?? ''
  const allowedOriginConfig = c.env.ALLOWED_ORIGIN ?? ''
  
  // Split allowed origins by comma and trim whitespace
  const allowedOrigins = allowedOriginConfig.split(',').map(o => o.trim())
  
  const isAllowed = 
    allowedOrigins.includes('*') || 
    allowedOrigins.includes(origin) ||
    // Dynamic match for localhost and local 127.0.0.1 dev servers
    origin.startsWith('http://localhost:') || 
    origin.startsWith('http://127.0.0.1:') ||
    origin === 'http://localhost' ||
    origin === 'http://127.0.0.1'

  if (isAllowed && origin) {
    c.header('Access-Control-Allow-Origin', origin)
    c.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS,PATCH')
    c.header('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With')
    c.header('Access-Control-Allow-Credentials', 'true')
    c.header('Access-Control-Max-Age', '86400')
  }

  // Intercept OPTIONS preflight requests
  if (c.req.method === 'OPTIONS') {
    if (!isAllowed) {
      return c.json({ error: 'CORS Blocked' }, 403)
    }
    return c.body(null, 204)
  }

  await next()
}
