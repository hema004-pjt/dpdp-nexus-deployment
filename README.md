# DPDP NEXUS
## Enterprise AI Privacy Intelligence & Compliance Platform
### Digital Personal Data Protection Act, 2023 (India)

[![Render Deploy](https://img.shields.io/badge/Render-Ready-46e3b7?style=flat&logo=render&logoColor=white)](https://render.com)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10+-3776ab?style=flat&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-blue.svg)](LICENSE)

DPDP NEXUS is an enterprise-grade AI compliance assessment and privacy intelligence platform aligned with India's **Digital Personal Data Protection Act, 2023 (DPDP Act 2023)**. It provides automated website privacy notice crawling, tracker and cookie telemetry analysis, Section-by-Section statutory evaluation, cryptographic evidence vaults, consulting-grade PDF/HTML audit dockets, and browser extensions.

---

## 🏛️ Project Structure

```text
dpdp-nexus/
├── app/
│   ├── main.py              # FastAPI application & unified API gateway
│   ├── engine.py            # Compliance crawler, rule engine, & report generator
│   ├── schema.sql           # SQLite database schema
│   ├── catalog.json         # Statutory rules & requirements catalog
│   └── static/
│       ├── index.html       # Enterprise single-page application frontend
│       ├── styles.css       # Platform UI stylesheet
│       ├── app.js           # Frontend client & telemetry controller
│       └── downloads/       # Downloadable client packages (APK & extensions)
├── extension/
│   ├── manifest.json        # Chrome & Edge Manifest V3 configuration
│   ├── background.js        # Background service worker
│   ├── content.js           # In-page DOM privacy inspection script
│   ├── popup.html           # Toolbar popup interface
│   ├── popup.js             # Extension controller & auto-lookup
│   ├── popup.css            # Extension styling
│   ├── options.html         # Extension settings page
│   ├── options.js           # Settings controller
│   └── icon.png             # Extension brand mark
├── docs/
│   ├── API_DOCUMENTATION.md # API endpoint specifications
│   └── RENDER_DEPLOYMENT.md # Step-by-step Render deployment guide
├── requirements.txt         # Minimal Python dependencies for Render
├── render.yaml              # Render blueprint for ONE free web service
├── README.md                # Project documentation
└── .gitignore               # Repository ignore specifications
```

---

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Start the Server
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Or directly:
```bash
python -m app.main
```

### 3. Access Services
- **Web Portal:** [http://localhost:8000/](http://localhost:8000/)
- **Interactive Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Health Endpoint:** [http://localhost:8000/health](http://localhost:8000/health)

---

## ☁️ Deployment on Render (1 Free Web Service)

This project is optimized to run as **ONE free Python web service** on Render.

1. Push this repository to GitHub: `https://github.com/hema004-pjt/dpdp-nexus`.
2. In Render, create a **New Blueprint** and connect your repository.
3. Render automatically picks up `render.yaml`:
   - **Language:** Python
   - **Plan:** Free
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Deploy! Your complete web application and API will be live at `https://<your-service>.onrender.com`.

For detailed instructions, see [`docs/RENDER_DEPLOYMENT.md`](docs/RENDER_DEPLOYMENT.md).

---

## 🌐 Chrome & Microsoft Edge Extension

Install the browser extension to audit websites in real time directly from your browser:

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `extension/` directory.
4. By default, the extension points to the deployed cloud engine with automatic fallback to `http://localhost:8000`.

---

## 📦 Downloadable Deliverables

The application serves pre-built packages from `/download/<file>`:
- **Android Native App:** `/downloads/DPDP-NEXUS-ANDROID.apk`
- **Chrome Extension Package:** `/downloads/DPDP-NEXUS-CHROME-EXTENSION.zip`
- **Edge Extension Package:** `/downloads/DPDP-NEXUS-EDGE-EXTENSION.zip`

---

## ⚖️ Statutory Coverage (DPDP Act 2023)

| Provision | Checkpoint | Engine Verification |
|---|---|---|
| **Section 5** | Notice & Purpose Disclosure | Priority crawler identifies privacy notices and evaluates plain-language purpose specification. |
| **Section 6** | Valid Consent Architecture | Verifies unbundled affirmative consent without pre-checked boxes. |
| **Section 6(4)** | Withdrawal Parity | Checks for accessible consent revocation mechanisms. |
| **Section 8** | Purpose-Linked Retention | Audits storage limitation disclosures and automated data erasure schedules. |
| **Section 8(5)** | Security Safeguards | Inspects transport encryption (TLS 1.3), `Secure` and `HttpOnly` cookie flags. |
| **Section 9** | Children's Data Protection | Flags missing verifiable parental consent and detects behavioral tracking scripts. |
| **Section 11–12** | Data Principal Rights | Summary access, correction, erasure, and nomination workflows. |
| **Section 13** | Grievance Redressal | Validates published Data Protection Officer contacts with 72h statutory SLAs. |
