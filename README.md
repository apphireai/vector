# vector

> Apphire's edge gateway. Every request passes through here first.

Hono.js Worker that sits in front of core and cortex. Handles routing, auth token forwarding, CORS, and rate limiting — all at the edge before a request ever reaches the backend.

## Stack

| Layer | Tech |
|-------|------|
| Runtime | Cloudflare Workers |
| Framework | Hono.js (TypeScript) |
| Responsibilities | Routing, CORS, rate limiting, header forwarding |

## What it does

- Routes `/api/*` to [core](https://github.com/apphireai/core)
- Routes `/ai/*` to [cortex](https://github.com/apphireai/cortex)
- Forwards Firebase `Authorization` headers downstream
- Enforces CORS policies
- Global rate limiting per IP

## Structure

```
src/
├── index.ts           # Worker entry, route table
├── middleware/        # CORS, rate limit, auth forward
└── types/
```

## Local Development

```bash
npm install
npm run dev            # → http://localhost:8786
```

## Deploy

```bash
npm run deploy
```

---

Part of the [Apphire](https://github.com/apphireai) platform. Sits between [prism](https://github.com/apphireai/prism) and all backend services.
