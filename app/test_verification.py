"""Automated Verification Suite for DPDP Nexus Render Deployment (Task 5)."""
import json
from pathlib import Path
from app.main import app, dispatch_engine_request, STATIC_DIR, DOWNLOADS_DIR
from app import engine

def main():
    print("=== 1. Testing SQLite Database Initialization ===")
    engine.init_db()
    con = engine.db()
    req_count = con.execute("SELECT count(*) as c FROM requirements").fetchone()["c"]
    print(f"SQLite DB OK: {req_count} statutory requirements loaded.")
    assert req_count > 0, "No requirements loaded in DB"

    print("\n=== 2. Testing /health endpoint ===")
    res = dispatch_engine_request("GET", "/health")
    print("Status:", res.status_code)
    print("Payload:", res.body.decode("utf-8"))
    assert res.status_code == 200, "/health did not return 200"

    print("\n=== 3. Testing Public Website Assessment ===")
    synthetic_crawl = {
        "start_url": "https://example.com/",
        "pages": [{
            "url": "https://example.com/",
            "status": 200,
            "title": "Example Site",
            "links": ["https://example.com/privacy"],
            "inputs": [{"tag": "input", "type": "email", "name": "email"}],
            "scripts": ["https://cdn.example.com/app.js"],
            "forms": [],
            "cookies": [],
            "text": "Privacy Policy. We collect data for specified purposes under Section 5. Contact DPO at dpo@example.com under DPDP Act Section 13.",
        }],
        "errors": [],
        "text": "Privacy Policy. We collect data for specified purposes under Section 5. Contact DPO at dpo@example.com under DPDP Act Section 13.",
        "third_parties": ["cdn.example.com"],
    }
    orig_crawl = engine.crawl_site
    engine.crawl_site = lambda url: synthetic_crawl
    try:
        scan_body = json.dumps({"url": "https://example.com"}).encode("utf-8")
        res = dispatch_engine_request("POST", "/api/v1/review-2/assessments/run", body=scan_body, headers={"Content-Type": "application/json"})
        print("Scan Status:", res.status_code)
        scan_data = json.loads(res.body.decode("utf-8"))
        print(f"Assessment ID: {scan_data['assessmentId']}, Score: {scan_data['score']}/100, Band: {scan_data['band']}")
        assert res.status_code == 200, "Scan failed"
        assert scan_data["score"] > 0, "Score was 0"
    finally:
        engine.crawl_site = orig_crawl

    print("\n=== 4. Testing Assessment History ===")
    res = dispatch_engine_request("GET", "/api/v1/assessments/history?limit=10")
    print("History Status:", res.status_code)
    hist = json.loads(res.body.decode("utf-8"))
    print(f"Total Assessments in History: {len(hist['items'])}")
    assert res.status_code == 200, "History failed"
    assert len(hist["items"]) >= 1, "History empty"

    print("\n=== 5. Testing Consulting-Grade Report Generation ===")
    rep_body = json.dumps({"assessment": scan_data}).encode("utf-8")
    res = dispatch_engine_request("POST", "/api/v1/reports/generate", body=rep_body, headers={"Content-Type": "application/json"})
    print("Report Generate Status:", res.status_code)
    assert res.status_code == 200, "Report generation failed"
    gen_data = json.loads(res.body.decode("utf-8"))
    download_url = gen_data["downloadUrl"]
    print(f"Report Generated: {gen_data['title']} -> {download_url}")

    # Fetch full HTML docket
    res_html = dispatch_engine_request("GET", f"{download_url}?format=html")
    print("HTML Report Status:", res_html.status_code)
    report_text = res_html.body.decode("utf-8")
    assert res_html.status_code == 200, "HTML report export failed"
    assert "Statutory Compliance Audit Docket" in report_text or "Compliance Docket" in report_text, "Report title missing"
    assert "Section 33" in report_text or "Financial Exposure" in report_text or "Penalty" in report_text, "Section 33 penalties missing"
    print("Report Generation OK: Full Consulting-Grade HTML Docket verified.")

    print("\n=== 6. Testing Static Frontend & Assets ===")
    index_file = STATIC_DIR / "index.html"
    styles_file = STATIC_DIR / "styles.css"
    app_js_file = STATIC_DIR / "app.js"
    assert index_file.exists(), "index.html missing"
    assert styles_file.exists(), "styles.css missing"
    assert app_js_file.exists(), "app.js missing"
    print(f"Static assets OK: index.html ({index_file.stat().st_size} bytes), styles.css ({styles_file.stat().st_size} bytes), app.js ({app_js_file.stat().st_size} bytes)")

    print("\n=== 7. Testing Extension Configuration ===")
    popup_js = Path("extension/popup.js").read_text(encoding="utf-8")
    assert "https://dpdp-nexus.onrender.com" in popup_js, "popup.js does not point to Render"
    manifest = json.loads(Path("extension/manifest.json").read_text(encoding="utf-8"))
    assert manifest["manifest_version"] == 3, "Manifest is not v3"
    assert Path("extension/icon.png").exists(), "icon.png missing in extension"
    print("Extension OK: Points to https://dpdp-nexus.onrender.com, Manifest V3 verified, icon.png present.")

    print("\n=== 8. Testing Downloadable Packages ===")
    assert (DOWNLOADS_DIR / "DPDP-NEXUS-ANDROID.apk").exists(), "APK missing in downloads"
    assert (DOWNLOADS_DIR / "DPDP-NEXUS-CHROME-EXTENSION.zip").exists(), "Chrome extension zip missing"
    assert (DOWNLOADS_DIR / "DPDP-NEXUS-EDGE-EXTENSION.zip").exists(), "Edge extension zip missing"
    print("Downloadable Assets OK: APK and extension zip bundles verified.")

    print("\n=======================================================")
    print("  ALL TASK 5 VERIFICATIONS PASSED SUCCESSFULLY (100%)  ")
    print("=======================================================")

if __name__ == "__main__":
    main()
