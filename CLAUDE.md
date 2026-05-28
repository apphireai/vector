# apphire-gateway

TypeScript Cloudflare Worker — CORS + reverse proxy for Apphire.

## Run locally
```bash
npm install
npm run dev   # http://localhost:8786
```

## Key env vars (wrangler.toml [vars])
- `BACKEND_API_URL` — apphire-api origin
- `BACKEND_AI_URL` — apphire-ai origin
- `ALLOWED_ORIGIN` — allowed CORS origin (e.g. https://apphire.pages.dev)

## Architecture
- All traffic enters through this gateway before reaching apphire-api or apphire-ai.
- `/api/*` → apphire-api, `/ai/*` → apphire-ai.
- CORS is handled in `src/middleware/cors.ts`.
- Authorization headers are forwarded as-is — auth verification happens in apphire-api.
