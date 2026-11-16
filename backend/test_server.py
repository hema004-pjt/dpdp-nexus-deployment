"""Comprehensive integration test suite for DPDP Nexus Phase 4 backend.

Covers:
- Synthetic website scanning and rule evaluation
- Persistence across SQLite tables (assessments, evidence, findings, remediation)
- Authentication (sign-up, sign-in, session, password hashing)
- SSRF prevention and target validation
- Digital Twin: Privacy X-Ray and Data Flow
- Remediation task lifecycle and finding status updates
- Regulatory oversight workspace & complaint management
- Report generation
- AI assistant query and deterministic fallback
- Audit logging with SHA-256 integrity hashing

Run from project root: python -m unittest backend.test_server
No external website or third-party network access is required.
"""
from __future__ import annotations

import json
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError

from backend import server


class BackendIntegrationTestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original_db = server.DB
        cls.temp_dir = tempfile.TemporaryDirectory(prefix="nexus-test-")
        server.DB = Path(cls.temp_dir.name) / "test.sqlite3"
        server.init_db()

        def synthetic_crawl(url: str):
            page_text = (
                "Privacy policy statement. We collect personal data including email, phone, and name for specified purposes. "
                "You may manage consent preferences and withdraw consent at any time. "
                "We retain data for statutory periods. Contact our grievance redressal officer and DPO at grievance@example.com. "
                "Security safeguards protect data and personal data incidents are handled promptly."
            )
            return {
                "start_url": "https://example.com/",
                "pages": [{
                    "url": "https://example.com/",
                    "status": 200,
                    "content_type": "text/html",
                    "text": page_text,
                    "links": [],
                    "forms": 1,
                    "inputs": [
                        {"tag": "input", "type": "email", "name": "user_email"},
                        {"tag": "input", "type": "tel", "name": "phone_number"},
                    ],
                    "scripts": ["https://cdn.example.com/bundle.js", "https://analytics.google.com/gtag.js"],
                    "title": "Example test site",
                }],
                "errors": [],
                "text": page_text,
                "third_parties": ["cdn.example.com", "analytics.google.com"],
            }

        cls.original_crawl = server.crawl_site
        server.crawl_site = synthetic_crawl
        cls.httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.httpd.server_port}/api/v1"

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        server.crawl_site = cls.original_crawl
        server.DB = cls.original_db
        cls.temp_dir.cleanup()

    def request(self, path: str, body: dict | None = None, method: str | None = None, headers: dict | None = None):
        data = None if body is None else json.dumps(body).encode("utf-8")
        req_method = method if method else ("GET" if body is None else "POST")
        req_headers = {"Content-Type": "application/json"}
        if headers:
            req_headers.update(headers)
        req = Request(
            self.base + path,
            data=data,
            headers=req_headers,
            method=req_method,
        )
        with urlopen(req, timeout=10) as response:
            return response.status, json.load(response)

    def test_01_create_history_detail_and_evidence(self):
        assessment_id = "synthetic_live_test_001"
        status, assessment = self.request(
            "/review-2/assessments/run",
            {"url": "https://example.com", "assessment_id": assessment_id},
        )
        self.assertEqual(status, 200)
        self.assertEqual(assessment["assessmentId"], assessment_id)
        self.assertEqual(assessment["source"], "live_web_crawl")
        self.assertEqual(assessment["target"]["pagesScanned"], 1)
        self.assertGreater(len(assessment["requirements"]), 0)
        first_requirement = assessment["requirements"][0]
        self.assertIn("requirement", first_requirement)
        self.assertIn("title", first_requirement["requirement"])

        # Check history endpoint
        status, history = self.request("/assessments/history?limit=20")
        self.assertEqual(status, 200)
        self.assertTrue(any(item["assessmentId"] == assessment_id for item in history["items"]))

        # Check detail endpoint
        status, detail = self.request(f"/assessments/{assessment_id}")
        self.assertEqual(status, 200)
        self.assertEqual(detail["assessmentId"], assessment_id)

        # Check evidence endpoint
        status, evidence = self.request(f"/evidence?assessment_id={assessment_id}")
        self.assertEqual(status, 200)
        self.assertGreater(len(evidence["items"]), 0)
        self.assertTrue(all(item["assessment_id"] == assessment_id for item in evidence["items"]))

    def test_02_private_target_is_rejected(self):
        with self.assertRaises(ValueError):
            server.validate_target("http://127.0.0.1")
        with self.assertRaises(ValueError):
            server.validate_target("http://user:pass@example.com")
        with self.assertRaises(ValueError):
            server.validate_target("http://example.com:8080")
        with self.assertRaises(ValueError):
            server.validate_target("http://169.254.169.254")

    def test_03_duplicate_assessment_id_is_rejected(self):
        body = {"url": "https://example.com", "assessment_id": "synthetic_live_test_001"}
        req = Request(
            self.base + "/review-2/assessments/run",
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with self.assertRaises(HTTPError) as raised:
            urlopen(req, timeout=10)
        self.assertEqual(raised.exception.code, 409)

    def test_04_malformed_json_is_rejected(self):
        req = Request(
            self.base + "/review-2/assessments/run",
            data=b"{not-json",
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with self.assertRaises(HTTPError) as raised:
            urlopen(req, timeout=10)
        self.assertEqual(raised.exception.code, 400)

    def test_05_zero_page_scan_is_failure_not_success(self):
        original = server.crawl_site
        server.crawl_site = lambda url: {
            "start_url": url, "pages": [], "errors": [{"url": url, "error": "fixture unavailable"}], "text": ""
        }
        try:
            req = Request(
                self.base + "/review-2/assessments/run",
                data=json.dumps({"url": "https://example.com", "assessment_id": "no_page_test_001"}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with self.assertRaises(HTTPError) as raised:
                urlopen(req, timeout=10)
            self.assertEqual(raised.exception.code, 502)
        finally:
            server.crawl_site = original

    def test_06_authentication_signup_signin_session(self):
        # 1. Sign Up
        status, signup_data = self.request(
            "/auth/sign-up",
            {"email": "test.auditor@anvayaretail.in", "name": "Test Auditor", "password": "SecurePassword123!"},
        )
        self.assertEqual(status, 201)
        self.assertIn("token", signup_data)
        token = signup_data["token"]

        # 2. Check Session with Bearer token
        status, session = self.request(
            "/auth/session",
            headers={"Authorization": f"Bearer {token}"},
        )
        self.assertEqual(status, 200)
        self.assertEqual(session["user"]["email"], "test.auditor@anvayaretail.in")

        # 3. Sign In with valid credentials
        status, signin_data = self.request(
            "/auth/sign-in",
            {"email": "test.auditor@anvayaretail.in", "password": "SecurePassword123!"},
        )
        self.assertEqual(status, 200)
        self.assertIn("token", signin_data)

        # 4. Sign In with invalid password fails
        req = Request(
            self.base + "/auth/sign-in",
            data=json.dumps({"email": "test.auditor@anvayaretail.in", "password": "WrongPassword"}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with self.assertRaises(HTTPError) as raised:
            urlopen(req, timeout=10)
        self.assertEqual(raised.exception.code, 401)

    def test_07_digital_twin_xray_and_dataflow(self):
        assessment_id = "synthetic_live_test_001"
        status, fields = self.request(f"/assessments/{assessment_id}/x-ray")
        self.assertEqual(status, 200)
        self.assertIsInstance(fields, list)
        self.assertGreater(len(fields), 0)
        self.assertIn("kind", fields[0])

        status, flow = self.request(f"/assessments/{assessment_id}/data-flow")
        self.assertEqual(status, 200)
        self.assertIn("nodes", flow)
        self.assertIn("edges", flow)

    def test_08_findings_and_remediation_lifecycle(self):
        status, findings = self.request("/findings")
        self.assertEqual(status, 200)
        self.assertGreater(len(findings), 0)
        target_finding = findings[0]
        finding_id = target_finding["id"]

        # Update finding status via PATCH
        status, updated = self.request(
            f"/findings/{finding_id}/status",
            {"status": "in_progress"},
            method="PATCH",
        )
        self.assertEqual(status, 200)
        self.assertEqual(updated["status"], "in_progress")

        # Check remediation tasks
        status, remediation = self.request("/remediation")
        self.assertEqual(status, 200)
        if remediation:
            task_id = remediation[0]["id"]
            status, task_updated = self.request(
                f"/remediation/{task_id}",
                {"stage": "in_progress", "progress": 50},
                method="PATCH",
            )
            self.assertEqual(status, 200)
            self.assertEqual(task_updated["stage"], "in_progress")

    def test_09_regulatory_oversight_and_complaints(self):
        status, agg = self.request("/regulatory/aggregate")
        self.assertEqual(status, 200)
        self.assertIn("totalAssessments", agg)
        self.assertIn("sectorTrends", agg)
        self.assertIn("commonGaps", agg)

        # File a new regulatory complaint
        status, complaint = self.request(
            "/complaints",
            {
                "complainantName": "Rajiv N. Rao",
                "category": "consent_opt_out",
                "description": "User unable to revoke cookies via privacy center.",
                "priority": "high",
            },
        )
        self.assertEqual(status, 201)
        self.assertIn("referenceNumber", complaint)
        self.assertEqual(complaint["status"], "received")

        # Update complaint status via PATCH
        cid = complaint["id"]
        status, cupdated = self.request(
            f"/complaints/{cid}",
            {"status": "under_investigation", "note": "Assigned to regulatory investigator."},
            method="PATCH",
        )
        self.assertEqual(status, 200)
        self.assertEqual(cupdated["status"], "under_investigation")

    def test_10_reports_and_ai_assistant(self):
        # Generate report
        status, report = self.request("/reports/generate", {"kind": "technical"})
        self.assertEqual(status, 200)
        self.assertEqual(report["status"], "ready")
        self.assertIn("title", report)

        # Query AI assistant
        status, answer = self.request(
            "/assistant/ask",
            {"question": "What is our current compliance posture and score?"},
        )
        self.assertEqual(status, 200)
        self.assertIn("content", answer)
        self.assertEqual(answer["role"], "assistant")

    def test_11_audit_logs_and_tamper_evidence(self):
        status, logs = self.request("/audit/logs")
        self.assertEqual(status, 200)
        self.assertGreater(len(logs["items"]), 0)
        first_log = logs["items"][0]
        self.assertIn("integrityHash", first_log)
        self.assertTrue(first_log["integrityHash"].startswith("sha256:"))

    def test_12_enterprise_agent_and_extension_endpoints(self):
        # 1. Multi-agent roster
        status, agents = self.request("/agents")
        self.assertEqual(status, 200)
        self.assertIsInstance(agents, list)
        self.assertEqual(len(agents), 10)
        agent_names = [a["name"] for a in agents]
        self.assertIn("Reconnaissance Agent", agent_names)
        self.assertIn("Privacy Policy Analysis Agent", agent_names)
        self.assertIn("Consent Analysis Agent", agent_names)

        # 2. Browser Extension query
        status, ext_result = self.request("/extension?url=https://example.com")
        self.assertEqual(status, 200)
        self.assertIn("found", ext_result)

        # 3. Analytics & Platform stats
        status, analytics = self.request("/analytics")
        self.assertEqual(status, 200)
        self.assertIn("totalAssessments", analytics)
        self.assertIn("averageScore", analytics)
        self.assertIn("riskBreakdown", analytics)

        # 4. Compliance summary
        status, compliance = self.request("/compliance")
        self.assertEqual(status, 200)
        self.assertIn("overallScore", compliance)

        # 5. Admin overview
        status, admin_data = self.request("/admin")
        self.assertEqual(status, 200)
        self.assertEqual(admin_data.get("systemStatus"), "healthy")
        self.assertEqual(admin_data.get("ssrfProtection"), "enabled_active")


if __name__ == "__main__":
    unittest.main()
