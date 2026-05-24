# apphire-gateway

Cloudflare Worker that acts as the stable API gateway for all Apphire services. The frontend always hits this Worker — backend URLs are env vars, so switching from Cloudflare Containers → Fly.io → Raspberry Pi is one command.

## Run locally
```bash
npm install
npm run dev   # http://localhost:8787
# Override backend: wrangler dev --var BACKEND_API_URL:http://localhost:8080
```

## Deploy
```bash
npm run deploy   # → apphire-gateway.workers.dev
```

## Switch backends (zero downtime)
```bash
wrangler secret put BACKEND_API_URL   # paste new URL, hit enter
wrangler secret put BACKEND_AI_URL    # paste new URL, hit enter
wrangler deploy                       # live in seconds
```

## Route map
- `/api/*` → apphire-api (Go/Gin REST API)
- `/ai/*` → apphire-ai (Python/FastAPI AI worker)
- `/health` → gateway health check

## Architecture note
This Worker is intentionally thin — no business logic here. CORS, routing, and header passthrough only. All logic lives in the backend services.
