# DPDP Nexus — Cloud Deployment Guide

This guide walks you through deploying the complete **DPDP Nexus** platform to the cloud with:
- **Frontend**: Next.js 15 on **Vercel** (free tier supported)
- **Backend**: Python 3.10+ / SQLite on **Render**, **Railway**, or any **Cloud VM / VPS**

---

## Architecture Overview

```
                      ┌─────────────────────────────────────────┐
                      │            Users / Clients              │
                      └────────────────────┬────────────────────┘
                                           │
                    HTTPS Requests         │       HTTPS API
                                           ▼
                 ┌───────────────────────────────────┐
                 │         Vercel (Frontend)         │
                 │   Next.js 15 App Router (53 pgs)  │
                 │   https://your-nexus.vercel.app   │
                 └─────────────────┬─────────────────┘
                                   │
              NEXT_PUBLIC_API_BASE_URL (CORS Allowed: *)
                                   │
                                   ▼
                 ┌───────────────────────────────────┐
                 │     Render / Railway (Backend)    │
                 │     Python API Server + SQLite    │
                 │   https://your-api.onrender.com   │
                 └─────────────────┬─────────────────┘
                                   │
                      ┌────────────┴────────────┐
                      ▼                         ▼
              Public Website           Audit DB & Evidence
                 Scanners                 (SQLite WAL)
```

---

## Option 1: Vercel (Frontend) + Render (Backend) [Recommended]

### Part A: Deploy the Backend on Render (Free)

1. **Sign in to Render**: Go to [render.com](https://render.com) and log in with GitHub/GitLab.
2. **Create New Web Service**:
   - Click **New +** → **Web Service**.
   - Connect your GitHub repository (or choose **Deploy from Git repo**).
3. **Configure Settings**:
   - **Name**: `dpdp-nexus-api`
   - **Environment**: `Python`
   - **Region**: Closest to your users (e.g., `Oregon (US West)` or `Frankfurt (EU)`)
   - **Branch**: `main`
   - **Root Directory**: `.` (or leave empty)
   - **Build Command**: `pip --version`
   - **Start Command**: `python backend/server.py`
   - **Instance Type**: `Free`
4. **Add Environment Variables**:
   - `HOST`: `0.0.0.0`
   - `NEXUS_ALLOWED_ORIGINS`: `*`
   - `NEXUS_AI_PROVIDER`: `deterministic`
5. **Deploy**:
   - Click **Create Web Service**.
   - Once deployed, copy your backend URL:  
     `https://dpdp-nexus-api.onrender.com`
   - Verify health: `https://dpdp-nexus-api.onrender.com/api/v1/health`

---

### Part B: Deploy the Frontend on Vercel

1. **Sign in to Vercel**: Go to [vercel.com](https://vercel.com) and log in with GitHub.
2. **Import Project**:
   - Click **Add New...** → **Project**.
   - Select your DPDP Nexus repository.
3. **Configure Build & Environment**:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `./`
   - **Environment Variables**:
     - Key: `NEXT_PUBLIC_API_BASE_URL`
     - Value: `https://dpdp-nexus-api.onrender.com/api/v1` *(Replace with your Render URL from Part A)*
4. **Deploy**:
   - Click **Deploy**.
   - Vercel will install dependencies, compile the 53 pages, and provide a live URL:  
     `https://your-project.vercel.app`

---

## Option 2: 1-Click Render Blueprint (`render.yaml`)

Both backend and frontend can be deployed together on Render using the included [`render.yaml`](render.yaml):

1. Push this repository to your GitHub account.
2. In Render, click **New +** → **Blueprint**.
3. Select your repository.
4. Render will automatically parse `render.yaml` and provision:
   - `dpdp-nexus-backend` (Python Web Service)
   - `dpdp-nexus-frontend` (Next.js Web Service)
5. Click **Apply** to deploy both services simultaneously.

---

## Option 3: Deploy on Railway

1. Go to [railway.app](https://railway.app) and click **New Project** → **Deploy from GitHub repo**.
2. **Service 1 (Backend)**:
   - Set Start Command: `python backend/server.py`
   - Set Port Variable: `PORT` (Railway automatically assigns this)
   - Add Volume (optional): Mount `/app/backend` to persist the SQLite database across restarts.
3. **Service 2 (Frontend)**:
   - Add a second service from the same repo.
   - Set Build Command: `NODE_OPTIONS="--max-old-space-size=4096" npm run build`
   - Set Start Command: `npm run start`
   - Add Variable: `NEXT_PUBLIC_API_BASE_URL=https://<your-railway-backend-url>/api/v1`

---

## Option 4: Single Cloud VM / VPS / Docker (AWS EC2 / DigitalOcean / Linode)

If you have a Linux VM (Ubuntu/Debian) or Docker:

```bash
# Clone the repository
git clone https://github.com/<your-username>/DPDP-Nexus.git
cd DPDP-Nexus

# Build and run with Docker
docker build -t dpdp-nexus .
docker run -d \
  -p 3000:3000 \
  -p 8000:8000 \
  --name dpdp-nexus-app \
  --restart unless-stopped \
  dpdp-nexus
```

Access:
- Frontend: `http://<your-server-ip>:3000`
- Backend API: `http://<your-server-ip>:8000/api/v1`

---

## Quick GitHub Push Instructions

To push this codebase to your own GitHub account:

```bash
# 1. Add all files and make the initial commit
git add .
git commit -m "feat: complete DPDP Nexus production release v4.0"

# 2. Link your GitHub remote repository
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>.git
git branch -M main

# 3. Push to GitHub
git push -u origin main
```

Once pushed, import directly to Vercel or Render!
