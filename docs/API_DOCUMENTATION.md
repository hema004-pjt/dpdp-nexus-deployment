# DPDP NEXUS — REST API Specification & Architecture Guide
**Platform Version:** 4.1.0 Enterprise  
**Statutory Framework:** Digital Personal Data Protection Act, 2023 (India)  
**Standard Ports:** Backend: `8000` | Frontend: `3000` | Mobile Gateway: `8000`

---

## Architecture Overview

DPDP Nexus employs a multi-tiered architecture consisting of:
1. **Agentic AI Pipeline:** 10 specialized intelligence agents orchestrating website reconnaissance, policy NLP extraction, statutory requirement evaluation, consent fairness tracing, and remediation generation.
2. **Deterministic Evidence Vault:** SQLite3 backed observable artifact store (`nexus_review2.sqlite3`) with cryptographic SHA-256 integrity hashing.
3. **Multi-Platform Access Layer:** Next.js 15 App Router web portal, Manifest V3 Chrome & Edge extensions, native Android APK with offline fallback, and PWA.

---

## Core API Endpoints

### 1. System & Health
- `GET /health` — Check engine status, database connection, and execution mode (live/demo).
- `GET /api/v1/system/status` — Comprehensive node statistics, uptime, crawl queue depth, and memory telemetry.

### 2. Assessment Engine
- `POST /api/v1/review-2/assessments/run`
  - **Payload:** `{"url": "https://example.com", "assessment_id": "optional_custom_id"}`
  - **Behavior:** Executes full 14-stage assessment: SSRF validation, DOM crawling, cookie/tracker inventory, 10-agent DPDP rule evaluation, scoring (0–100), and finding synthesis.
  - **Response:** Full `LiveAssessment` object with score, risk band, requirement traces, and evidence count.
- `GET /api/v1/review-2/assessments/latest` — Retrieves the most recent assessment.
- `GET /api/v1/assessments/history?limit=20` — Retrieves paginated historical assessments.
- `GET /api/v1/assessments/{id}` — Retrieves full assessment detail by ID.
- `GET /api/v1/assessments/compare?a={id_1}&b={id_2}` — Generates statutory differential matrix between two runs.

### 3. Evidence Vault
- `GET /api/v1/evidence` — List all evidence artifacts across all assessments.
- `GET /api/v1/evidence?assessment_id={id}` — List artifacts collected specifically for an assessment.
- `GET /api/v1/evidence/{id}` — Retrieve full artifact detail, including URL origin, extraction timestamp, and raw snippet.

### 4. Findings & Remediation
- `GET /api/v1/findings` — Retrieve statutory findings filtered by severity (`critical`, `high`, `medium`, `low`).
- `GET /api/v1/findings/{id}` — Retrieve specific finding with recommended remediation steps and applicable DPDP section reference.

### 5. Multi-Agent Cockpit & Telemetry
- `GET /api/v1/agents` — Returns real-time status, findings count, and evidence counts for all 10 specialized AI agents.
- `GET /api/v1/monitoring/events` — Stream broadcasting real-time agent execution states:
  - *A. Reconnaissance Agent*
  - *B. Privacy Policy Analysis Agent*
  - *C. Consent Analysis Agent*
  - *D. Data Retention Agent*
  - *E. User Rights Agent*
  - *F. Security and Breach Agent*
  - *G. Children Data Protection Agent*
  - *H. Grievance Redressal Agent*
  - *I. Compliance Intelligence Agent*
  - *J. Recommendation Agent*

### 6. Browser Extension Integration API
- `GET /api/v1/extension?url={target_url}` — In-browser active tab lookup. Returns existing assessment score, risk classification, key findings, and statutory checks matrix.
- `POST /api/v1/scan` or `POST /api/v1/review-2/assessments/run` — Triggers live assessment from browser extension toolbar popup or context menu.

### 7. Analytics, Compliance & Administration
- `GET /api/v1/analytics` — Platform metrics: total websites assessed, average compliance score, risk breakdown, and compliance trends.
- `GET /api/v1/compliance` — Statutory posture summary against DPDP Act 2023 with individual requirement scores.
- `GET /api/v1/admin` — System health, uptime, AI provider configuration, total registered users, audit log integrity, and SSRF status.

### 6. Regulatory & Grievance Workspace
- `GET /api/v1/regulatory/reports` — Statutory audit reports ready for export.
- `POST /api/v1/grievance/tickets` — File citizen/data principal grievance against non-compliant fiduciaries.
- `GET /api/v1/grievance/tickets` — List active grievance proceedings and SLAs.

### 7. Reports & Exports
- `GET /api/v1/reports/export/{id}?format=html` — Export styled audit-ready HTML compliance report.
- `GET /api/v1/reports/export/{id}?format=json` — Export full machine-readable JSON evaluation tree.

---

## Error Handling & Status Codes
- `200 OK` — Successful operation.
- `400 Bad Request` — Invalid or unparseable target URL, private IP / SSRF violation.
- `404 Not Found` — Assessment ID or resource does not exist.
- `500 Internal Error` — Engine processing fault (logged in system logs).
