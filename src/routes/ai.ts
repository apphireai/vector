import { Hono } from 'hono'
import type { Env } from '../types'

export const aiRouter = new Hono<{ Bindings: Env }>()

// Hop-by-hop headers that should not be forwarded
const HOP_BY_HOP_HEADERS = [
  'connection',
  'keep-alive',
  'public',
  'proxy-authenticate',
  'transfer-encoding',
  'upgrade'
]

aiRouter.all('/*', async (c) => {
  const url = new URL(c.req.url)
  
  // Strip '/ai' or '/trigger' prefix to match backend AI route mappings
  const path = url.pathname.replace(/^\/(ai|trigger)/, '')
  const target = `${c.env.BACKEND_AI_URL.replace(/\/$/, '')}${path}${url.search}`

  // 1. Prepare request headers (omit Host and hop-by-hop headers)
  const forwardHeaders = new Headers()
  c.req.raw.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase()
    if (lowerKey !== 'host' && !HOP_BY_HOP_HEADERS.includes(lowerKey)) {
      forwardHeaders.set(key, value)
    }
  })

  // Add standard forwarding headers
  forwardHeaders.set('X-Forwarded-Host', url.host)
  forwardHeaders.set('X-Forwarded-Proto', url.protocol.replace(':', ''))
  const clientIp = c.req.header('CF-Connecting-IP')
  if (clientIp) {
    forwardHeaders.set('X-Forwarded-For', clientIp)
  }

  try {
    const res = await fetch(target, {
      method: c.req.method,
      headers: forwardHeaders,
      body: ['GET', 'HEAD', 'OPTIONS'].includes(c.req.method) ? undefined : c.req.raw.body,
      redirect: 'manual' // Pass redirects through to client
    })

    // 2. Prepare response headers (filter out upstream CORS and encoding/length headers)
    const responseHeaders = new Headers()
    res.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase()
      const isCorsHeader = lowerKey.startsWith('access-control-')
      const isLengthOrEncoding = ['content-encoding', 'content-length', 'transfer-encoding'].includes(lowerKey)
      
      if (!isCorsHeader && !isLengthOrEncoding && !HOP_BY_HOP_HEADERS.includes(lowerKey)) {
        responseHeaders.set(key, value)
      }
    })

    // 3. Merge CORS headers set by Hono middleware context and return native Response
    c.res.headers.forEach((value, key) => {
      responseHeaders.set(key, value)
    })

    return new Response(res.body, { 
      status: res.status, 
      headers: responseHeaders 
    })
  } catch (error) {
    console.error(`AI Proxy Error for ${target}:`, error)
    return c.json({ 
      error: 'Bad Gateway', 
      message: 'Failed to communicate with AI Backend service.' 
    }, 502)
  }
})
