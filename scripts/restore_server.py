import os

src_file = r"DPDP-Nexus-Phase3_backup_20231115/backend/server.py"
dst_file = r"DPDP-Nexus-Phase3/backend/server.py"

with open(src_file, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update HOST and PORT defaults with .strip()
content = content.replace(
    'PORT = int(os.getenv("PORT", "8000"))',
    'PORT = int(os.getenv("PORT", "8000").strip())'
)
content = content.replace(
    'HOST = os.getenv("HOST", "0.0.0.0")',
    'HOST = os.getenv("HOST", "127.0.0.1").strip()'
)

# 2. Add CORS support for extension and mobile
old_cors = '"http://localhost:3000,http://127.0.0.1:3000"'
new_cors = '"http://localhost:3000,http://127.0.0.1:3000,chrome-extension://*,capacitor://localhost,http://localhost"'
content = content.replace(old_cors, new_cors)

# 3. Add /health route alias in do_GET
health_target = 'if path == "/api/v1/health":'
health_replacement = '''if path in ("/health", "/api/v1/health"):
                return self.send_json(200, {
                    "status": "ok",
                    "ok": True,
                    "database": "sqlite",
                    "mode": "live_local_backend",
                    "timestamp": now_iso(),
                    "features": ["scanner", "auth", "digital_twin", "regulatory", "remediation", "audit_log", "ai_agent"],
                })'''
content = content.replace(health_target, health_replacement, 1)

# 4. Add /api/v1/scan to assessment routes in do_POST
scan_target = 'if path in ("/api/v1/review-2/assessments/run", "/api/v1/assessments"):'
scan_replacement = 'if path in ("/api/v1/review-2/assessments/run", "/api/v1/assessments", "/api/v1/scan"):'
content = content.replace(scan_target, scan_replacement, 1)

# 5. Comment out demo seeding in init_db
content = content.replace(
    'make_assessment(None, "assessment_demo_001", persist=True)',
    '# Demo assessment seeding disabled - clean production mode\n    pass'
)

with open(dst_file, "w", encoding="utf-8") as f:
    f.write(content)

print(f"Successfully restored server.py! Total lines: {len(content.splitlines())}")
