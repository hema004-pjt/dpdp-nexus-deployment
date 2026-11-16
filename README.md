# DPDP NEXUS
## Enterprise-Grade Agentic AI Privacy Intelligence & Compliance Platform

> **Intelligence for a Privacy-First Digital India**  
> Aligned with India's **Digital Personal Data Protection Act, 2023 (DPDP Act 2023)**

DPDP NEXUS is an enterprise-grade AI compliance assessment and privacy intelligence platform. It features an agentic multi-agent architecture, real-time website crawler with strict SSRF & DNS rebinding protection, interactive 3D WebGL privacy intelligence globe, high-performance SQLite database vault, Manifest V3 Chrome & Microsoft Edge browser extensions, installable Progressive Web App (PWA), and native Android APK.

---

## 🚀 Quick Start (Windows)

We provide pre-configured Windows scripts for instant startup:

1. **Start Complete Platform (Backend + Frontend + Browser Open):**
   ```bat
   START-ALL.bat
   ```
   *Automatically starts the Python API engine on port 8000, Next.js portal on port 3000, and launches http://localhost:3000/.*

2. **Start Backend Only:**
   ```bat
   START-BACKEND.bat
   ```

3. **Start Frontend Only:**
   ```bat
   START-FRONTEND.bat
   ```

4. **Stop All Services:**
   ```bat
   STOP-ALL.bat
   ```

---

## 📦 Deliverables & Download Packages

All packages are available in the repository root and downloadable directly via the Web Portal at `/download`:

| Package | File | Size | Description |
|---|---|---|---|
| **Complete Platform ZIP** | `DPDP-NEXUS-COMPLETE.zip` | ~7.3 MB | Full source code, backend, frontend, database, scripts & extensions |
| **Chrome Extension** | `DPDP-NEXUS-CHROME-EXTENSION.zip` | ~28 KB | Manifest V3 extension for Google Chrome (Load Unpacked ready) |
| **Microsoft Edge Extension** | `DPDP-NEXUS-EDGE-EXTENSION.zip` | ~28 KB | Manifest V3 extension for Microsoft Edge |
| **Android Native App** | `DPDP-NEXUS-ANDROID.apk` | ~1.68 MB | Verified & signed release APK with offline fallback & bottom nav |

---

## 🏛️ Platform Architecture

### 1. Frontend Web Portal
- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS, Framer Motion, Radix UI Primitives, Lucide Icons
- **Visualizations:** Three.js 3D Interactive Privacy Globe (`PrivacyGlobe3D`), Recharts, SVG circular dials, proximity-aware radar orbits (`NexusCore`)
- **Portals:**
  - **Landing Page:** 3D Privacy Intelligence Globe, platform statistics, DPDP Act overview, and instant scanner
  - **Executive & Board Dashboard:** High-level statutory readiness, risk distributions, and compliance velocity
  - **Agent Command Centre:** Multi-agent telemetry, live confidence meters, and individual agent findings
  - **Evidence Vault:** Cryptographically hashed DOM, network, policy, and tracker artifacts
  - **Role-Based Portals:** Organization, Government Regulator, Citizen, Auditor, and Developer

### 2. Python Compliance Engine & Database
- **Server:** High-performance, zero-external-dependency Python engine (`backend/server.py`) with thread-safe request handling
- **Database Vault:** SQLite3 (`backend/nexus_review2.sqlite3`) with WAL journal mode, token session management, PBKDF2 password hashing, and tamper-evident SHA-256 audit logging
- **Crawler:** Live same-origin crawler with priority privacy policy discovery, metadata extraction, tracker detection, cookie flag inspection, and private IP/SSRF blocking

### 3. Agentic AI Intelligence Engine (10 Specialized Agents)
1. **Reconnaissance Agent:** Maps endpoints, validates SSL/TLS certs, and collects metadata.
2. **Privacy Policy Analysis Agent:** Extracts policy text and verifies purpose-specification disclosures.
3. **Consent Analysis Agent:** Evaluates affirmative action, pre-ticked box absence, and withdrawal parity.
4. **Data Retention Agent:** Analyzes storage limitations and statutory erasure commitments.
5. **User Rights Agent:** Audits mechanisms for access, correction, erasure, and nomination under Sec 11–13.
6. **Security & Breach Agent:** Observes transport security, cookie flags (`Secure`, `HttpOnly`, `SameSite`), and incident protocols.
7. **Children Data Protection Agent:** Verifies age gates, parental consent workflows, and tracking restrictions (Sec 9).
8. **Grievance Redressal Agent:** Validates publication of Grievance Officer contacts with statutory SLAs.
9. **Compliance Intelligence Agent:** Computes weighted statutory readiness scores (0–100) and risk classifications.
10. **Recommendation Agent:** Generates prioritized remediation engineering directives and code snippets.

---

## 🌐 Chrome & Microsoft Edge Browser Extension

The extension integrates directly with the DPDP NEXUS engine to deliver in-browser compliance intelligence:

### Features:
1. **Toolbar Popup:** Shows current domain, compliance score, risk level, and statutory checks matrix.
2. **Instant "Analyze This Website" Button:** Reads active tab URL, submits to backend, displays progress, and renders live score.
3. **Auto-Lookup:** Automatically queries backend for any prior assessment on the active domain.
4. **Floating Privacy Badge:** Lightweight in-page overlay showing privacy score with expandable details.
5. **Configurable Endpoints:** Seamless toggle between Localhost (`http://localhost:8000`) and Cloud Engine (`https://dpdp-nexus-api.onrender.com`).

### Installation (Developer Mode):
1. Open Google Chrome (`chrome://extensions`) or Microsoft Edge (`edge://extensions`).
2. Toggle on **Developer mode** in the top right.
3. Extract `DPDP-NEXUS-CHROME-EXTENSION.zip` (or `extension/` directory).
4. Click **Load unpacked** and select the extension folder.

---

## 📱 Mobile Experience & PWA

- **Progressive Web App (PWA):** Installable directly from Chrome/Edge mobile browsers via `manifest.json` and `sw.js`.
- **Android APK (`DPDP-NEXUS-ANDROID.apk`):**
  - Standalone Android application with built-in navigation bar.
  - Zero CORS redirect barriers, offline contingency page, and cleartext HTTP support for local intranet gateways.

---

## 🧪 Automated Testing & Verification

DPDP NEXUS includes an automated integration test suite covering all core modules:

```bash
python -m unittest backend.test_server -v
```

### Verified Test Suites (12/12 Passing):
- `test_01_create_history_detail_and_evidence`: End-to-end scan, history query, detail extraction, evidence persistence
- `test_02_private_target_is_rejected`: Strict SSRF, DNS rebinding, and private IP blocking
- `test_03_duplicate_assessment_id_is_rejected`: Conflict handling and ID idempotency
- `test_04_malformed_json_is_rejected`: Input schema validation and sanitization
- `test_05_zero_page_scan_is_failure_not_success`: Crawler evidence boundedness verification
- `test_06_authentication_signup_signin_session`: User registration, PBKDF2 authentication, and session cookie validation
- `test_07_digital_twin_xray_and_dataflow`: Digital twin graph extraction and data-flow mapping
- `test_08_findings_and_remediation_lifecycle`: Finding status updates, remediation workflow, and severity sorting
- `test_09_regulatory_oversight_and_complaints`: Grievance filing, regulatory complaints queue, and resolution tracking
- `test_10_reports_and_ai_assistant`: HTML/PDF/JSON report generation and AI question-answering
- `test_11_audit_logs_and_tamper_evidence`: Immutable audit trail with SHA-256 cryptographic verification
- `test_12_enterprise_agent_and_extension_endpoints`: Multi-agent roster, browser extension API, compliance summary, and admin metrics

---

## 📜 Statutory Framework & Methodology

DPDP NEXUS evaluates websites against the statutory rules of the **Digital Personal Data Protection Act, 2023 (India)**:
- **Section 5:** Notice requirements and purpose specification
- **Section 6:** Consent validity, granularity, and withdrawal parity
- **Section 8:** Obligations of Data Fiduciaries, security safeguards, and grievance redressal
- **Section 9:** Processing of personal data of children
- **Section 11–14:** Data Principal rights (Access, Correction, Erasure, Grievance Redressal, Nomination)
- **Section 16:** Transfer of personal data outside India

> **Disclaimer:** DPDP NEXUS provides technical and policy readiness risk indicators grounded in observable web evidence. It does not constitute legal certification or statutory legal advice.
