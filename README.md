# apphire-gateway

> Apphire's edge gateway. Every request passes through here first.

Hono.js Worker that sits in front of apphire-api and apphire-ai. Handles routing, CORS, and header forwarding at the edge.

## Stack

| Layer | Tech |
|-------|------|
| Runtime | Cloudflare Workers |
| Framework | Hono.js (TypeScript) |
| Responsibilities | Routing, CORS, header forwarding |

## Structure

```
src/
├── index.ts           # Worker entry, route registration
├── types.ts           # Env interface
├── middleware/
│   └── cors.ts        # CORS handler
└── routes/
    ├── api.ts         # Proxy /api/* → apphire-api
    └── ai.ts          # Proxy /ai/* → apphire-ai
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

Part of the [Apphire](https://github.com/apphireai) platform. Sits between [apphire-web](https://github.com/apphireai/prism) and all backend services.
