# DPDP Nexus — Review 2 Build

## What is implemented

Review 2 is the **Compliance Intelligence** layer that consumes the Review 1 evidence catalogue and produces an evidence-bounded, deterministic assessment.

### Flow

Review 1 evidence → requirement mapping → deterministic rule evaluation → requirement posture → readiness/risk score → findings → remediation guidance.

### Local backend

A zero-cost Python standard-library backend is included under `backend/`.

- `backend/server.py` — HTTP API + SQLite persistence
- `backend/schema.sql` — relational schema
- `backend/catalog.json` — seeded project requirements, rules and Review 1 evidence
- `backend/nexus_review2.sqlite3` — created automatically on first backend start

The backend exposes:

- `GET /api/v1/health`
- `GET /api/v1/mode`
- `GET /api/v1/rules/requirements`
- `GET /api/v1/evidence`
- `GET /api/v1/review-2/assessments/latest`
- `POST /api/v1/review-2/assessments/run`

## Run on Windows

From the project root:

```powershell
python backend/server.py
```

In a second terminal:

```powershell
npm install
npm run dev
```

Then open:

`http://localhost:3000/nexus/review-2`

Or use:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-review2.ps1
```

## Run on macOS/Linux

```bash
./scripts/start-review2.sh
```

## Data provenance

The UI marks the assessment as `LIVE · LOCAL BACKEND`. It does not silently fall back to demo data when the backend is unavailable.

The backend is deliberately evidence-bounded: missing evidence is represented as `INSUFFICIENT_EVIDENCE`, not automatically as failure.

## Legal/research boundary

The requirement catalogue is the project's documented plain-language theme catalogue. It is not statutory text and does not certify legal compliance. Before a real compliance decision, each requirement/rule must be validated against the authoritative DPDP Act, Rules and commencement notifications.

The application therefore describes its output as a **readiness/risk assessment** and keeps human review in the loop.

## Future migration

The SQL schema is intentionally relational and simple. The local SQLite implementation is the zero-cost development/demo backend. It can later be migrated to PostgreSQL without changing the Review 2 UI contract.
