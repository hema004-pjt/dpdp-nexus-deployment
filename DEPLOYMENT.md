# DPDP Nexus — Deployment Guide

## Quick Start (Development)

### 1. Start Backend (Terminal 1)
```bash
cd backend
python server.py
```
Backend starts on **http://localhost:8000**

### 2. Start Frontend (Terminal 2)
```bash
npm install
npm run dev
```
Frontend starts on **http://localhost:3000**

### 3. Access the Application
- **Main App**: http://localhost:3000
- **Sign in**: `meera.raghavan@anvayaretail.in` / `NexusAdmin2026!`
- **Backend Health**: http://localhost:8000/api/v1/health

---

## Production Deployment

### Build Frontend
```bash
# Increase Node heap to prevent OOM on large page sets (53 pages)
NODE_OPTIONS=--max-old-space-size=4096 npm run build
npm run start
```

### Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

For production with a remote backend:
```env
NEXT_PUBLIC_API_BASE_URL=https://your-api-domain.com/api/v1
```

### Backend Configuration (Environment Variables)
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8000` | Backend HTTP port |
| `HOST` | `0.0.0.0` | Bind address |
| `NEXUS_ALLOWED_ORIGINS` | `http://localhost:3000` | CORS origins (comma-separated) |
| `NEXUS_AI_PROVIDER` | `auto` | AI provider: `auto`, `ollama`, `external`, `deterministic` |
| `NEXUS_AI_OLLAMA_URL` | `http://localhost:11434/api/generate` | Ollama endpoint |
| `NEXUS_AI_OLLAMA_MODEL` | `llama3.2` | Ollama model name |
| `NEXUS_AI_API_KEY` | _(empty)_ | OpenAI-compatible API key |
| `NEXUS_AI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible base URL |
| `NEXUS_AI_MODEL` | `gpt-4o-mini` | Model name for external API |
| `NEXUS_MAX_PAGES` | `10` | Max pages crawled per assessment |

---

## Docker Deployment

```bash
docker build -t dpdp-nexus .
docker run -p 3000:3000 -p 8000:8000 dpdp-nexus
```

The Dockerfile builds and serves both frontend and backend.

---

## AI Provider Setup (Optional)

### Option A: Local Ollama (Recommended for Privacy)
```bash
# Install Ollama: https://ollama.ai
ollama pull llama3.2
# Backend auto-detects Ollama at localhost:11434
```

### Option B: OpenAI-Compatible API
Set environment variables:
```env
NEXUS_AI_PROVIDER=external
NEXUS_AI_API_KEY=sk-...
NEXUS_AI_BASE_URL=https://api.openai.com/v1
NEXUS_AI_MODEL=gpt-4o-mini
```

### Option C: Deterministic Engine (Default)
No configuration needed. The built-in rules engine handles all assessments without AI.

---

## Chrome Extension

1. Open Chrome → `chrome://extensions`
2. Enable **Developer Mode**
3. Click **Load unpacked** → select the `extension/` directory

---

## Running Tests

```bash
# Backend integration tests (11 tests)
npm run test:backend

# Frontend type check
npm run typecheck

# Lint
npm run lint
```

---

## Credentials

| Role | Email | Password |
|------|-------|----------|
| Privacy Professional | `meera.raghavan@anvayaretail.in` | `NexusAdmin2026!` |

New accounts can be created at the sign-up page.

---

## Architecture

```
DPDP Nexus/
├── backend/
│   ├── server.py          # Python stdlib HTTP server (zero external deps)
│   ├── schema.sql          # SQLite schema (auto-initialized)
│   ├── catalog.json        # DPDP compliance rules catalog
│   └── test_server.py      # 11 integration tests
├── src/
│   ├── app/               # Next.js 15 App Router pages
│   ├── features/          # Feature-organized React components
│   ├── services/          # API service layer (live backend + fallbacks)
│   ├── components/        # Shared UI components
│   └── config/            # Routes, endpoints, navigation
├── extension/             # Chrome MV3 extension
└── public/                # Static assets
```

---

## Legal Disclaimer

DPDP Nexus is a decision-support tool. All compliance assessments represent technical observations and do not constitute legal advice or certification under the Digital Personal Data Protection Act, 2023. Human review by a qualified Data Protection Officer is required for all compliance decisions.
