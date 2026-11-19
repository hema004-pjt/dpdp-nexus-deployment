# Deploying DPDP Nexus on Render

This guide outlines how to deploy **DPDP Nexus** as a single, unified Python FastAPI web service on the Render Free Tier.

---

## 1. Prerequisites
- A [Render](https://render.com) account.
- Your GitHub repository: `https://github.com/hema004-pjt/dpdp-nexus`

---

## 2. Deployment Architecture
DPDP Nexus is pre-configured to run as **ONE free Python web service** that serves:
1. **FastAPI REST API & OpenAPI Swagger documentation** (`/docs` & `/api/v1/...`).
2. **DPDP Compliance Crawler & Evaluation Engine** with SQLite database persistence.
3. **Single-Page Application (SPA)** static frontend (`/`, `/static/styles.css`, `/static/app.js`).
4. **Downloadable Deliverables** (`/downloads/DPDP-NEXUS-ANDROID.apk`, `/downloads/DPDP-NEXUS-CHROME-EXTENSION.zip`, etc.).

---

## 3. Deployment Methods

### Method A: Blueprint Deployment (Recommended)
1. In your Render Dashboard, click **New +** and select **Blueprint**.
2. Connect your repository: `https://github.com/hema004-pjt/dpdp-nexus`.
3. Render will automatically detect `render.yaml` in the repository root.
4. Click **Apply**.
5. Render will automatically build the service using `pip install -r requirements.txt` and start with:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```

### Method B: Manual Web Service Creation
If you prefer creating the web service manually:
1. In the Render Dashboard, click **New +** → **Web Service**.
2. Connect `https://github.com/hema004-pjt/dpdp-nexus`.
3. Fill in the following settings:
   - **Name:** `dpdp-nexus`
   - **Region:** Oregon (US West) or your preferred region
   - **Branch:** `main`
   - **Language:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Plan:** `Free`
4. Add Environment Variables:
   - `PORT`: `10000`
   - `HOST`: `0.0.0.0`
   - `NEXUS_AI_PROVIDER`: `deterministic`
   - `NEXUS_ALLOWED_ORIGINS`: `*`
5. Click **Create Web Service**.

---

## 4. Verification Checklist
Once deployment succeeds (approx. 1–2 minutes):
1. **Health Check:**
   Open `https://<your-service-name>.onrender.com/health` — should return `{"status": "ok", ...}`.
2. **Interactive Swagger Docs:**
   Open `https://<your-service-name>.onrender.com/docs`.
3. **Web Application Portal:**
   Open `https://<your-service-name>.onrender.com/` — the executive dashboard loads with live engine telemetry.
4. **Website Audit:**
   Input a target domain (e.g. `https://example.com`) and click **Analyze Website**.
5. **Report Generation:**
   Click **View Formal Docket Report** to inspect the 8-section compliance report in modal or print layout.
6. **Browser Extension:**
   Install the unpacked extension from `extension/` in Chrome or Edge; it will connect to the deployed Render URL with automatic local fallback.
