# GlenTech Movies API

YOUR MOVIES. YOUR API. YOUR ECOSYSTEM.

## Setup

1. Create a Neon PostgreSQL database and run `database/schema.sql`.
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`.
3. Seed an admin account (see `scripts/seed-admin.js` if provided, or insert manually with bcrypt).
4. Deploy to Vercel: `vercel --prod` or connect the GitHub repository.
5. Set environment variables in the Vercel dashboard.

## Upstream

ScenaAPI base URL: `https://app.scena.eu.cc`. The six confirmed endpoints are used.
No upstream authentication is added by default. If ScenaAPI requires authentication,
set `SCENA_AUTH_HEADER` in the environment variables.

## Testing

After deployment, test with a real GlenTech API key:

```bash
curl -H "X-API-Key: glentech_live_..." \
  "https://your-project.vercel.app/api/v1/movies/550/stream"
