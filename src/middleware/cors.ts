import type { MiddlewareHandler } from 'hono'
import type { Env } from '../types'

export const corsMiddleware: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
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
}
