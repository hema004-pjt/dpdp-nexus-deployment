# DPDP Nexus Phase 3 deployment

## Frontend — Vercel

Set:

`NEXT_PUBLIC_API_BASE_URL=https://YOUR-BACKEND-DOMAIN/api/v1`

Build command:

`npm run build`

The frontend is a normal Next.js App Router application.

## Backend — Render / any Python web host

Start command:

`python backend/server.py`

The server reads:

- `HOST` (default `0.0.0.0`)
- `PORT` (default `8000`)
- `NEXUS_MAX_PAGES` (default `10`)

SQLite is suitable for local research/demo use. A cloud deployment that needs durable history should move the assessment store to PostgreSQL or attach persistent storage.

## Browser extension

The extension is in `extension/`. For a hosted deployment, open its popup Settings and set:

- Backend URL: `https://YOUR-BACKEND-DOMAIN`
- Dashboard URL: `https://YOUR-FRONTEND-DOMAIN/nexus/dashboard`

The extension uses the same assessment endpoint as the dashboard.
