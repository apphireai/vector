import { Hono } from 'hono'
import type { Env } from '../types'

export const apiRouter = new Hono<{ Bindings: Env }>()

apiRouter.all('/*', async (c) => {
  const url = new URL(c.req.url)
  const target = `${c.env.BACKEND_API_URL}${url.pathname}${url.search}`
  const res = await fetch(target, {
    method: c.req.method,
    headers: c.req.raw.headers,
    body: ['GET', 'HEAD'].includes(c.req.method) ? undefined : c.req.raw.body,
  })
  return new Response(res.body, { status: res.status, headers: res.headers })
})
