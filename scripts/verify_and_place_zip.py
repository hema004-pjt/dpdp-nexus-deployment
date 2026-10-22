#!/usr/bin/env python3
"""Create and verify DPDP-Nexus-Phase4-Complete.zip in both workspace root and project directory."""
import os
import shutil
import zipfile
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent.parent
WORKSPACE_DIR = PROJECT_DIR.parent

PROJECT_ZIP = PROJECT_DIR / "DPDP-Nexus-Phase4-Complete.zip"
WORKSPACE_ZIP = WORKSPACE_DIR / "DPDP-Nexus-Phase4-Complete.zip"

EXCLUDE_DIRS = {
    "node_modules",
    ".next",
    "__pycache__",
    ".git",
    "backup",
    ".gemini",
}

EXCLUDE_EXTS = {
    ".pyc",
    ".pyo",
    ".sqlite3-journal",
}

EXCLUDE_FILES = {
    "test.sqlite3",
    "DPDP-Nexus-Phase4-Complete.zip",
}

def package_and_verify():
    # 1. Package to PROJECT_ZIP
    print(f"Creating clean archive from {PROJECT_DIR}...")
    file_count = 0
    with zipfile.ZipFile(PROJECT_ZIP, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(PROJECT_DIR):
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS and not d.startswith(".")]
            for file in files:
                if file in EXCLUDE_FILES or any(file.endswith(ext) for ext in EXCLUDE_EXTS):
                    continue
                file_path = Path(root) / file
                rel_path = file_path.relative_to(PROJECT_DIR)
                zf.write(file_path, arcname=str(rel_path))
                file_count += 1

    # 2. Copy to WORKSPACE_ZIP as well
    shutil.copy2(PROJECT_ZIP, WORKSPACE_ZIP)

    # 3. Verify contents
    required_files = [
        "package.json",
        "backend/server.py",
        "backend/schema.sql",
        "backend/test_server.py",
        "COMPLETION_REPORT.md",
        "extension/manifest.json",
        "extension/popup.html",
        "extension/popup.js",
        "src/app/layout.tsx",
        "src/config/nav.ts",
        "src/config/routes.ts",
    ]

    with zipfile.ZipFile(PROJECT_ZIP, "r") as zf:
        namelist = set(zf.namelist())
        missing = [rf for rf in required_files if rf not in namelist and rf.replace("/", "\\") not in namelist]
        forbidden_present = [f for f in namelist if any(ex in f for ex in ("node_modules", ".next", "__pycache__", ".git"))]

    p_size = PROJECT_ZIP.stat().st_size
    w_size = WORKSPACE_ZIP.stat().st_size

    print("\n=== VERIFICATION RESULTS ===")
    print(f"Project ZIP:   {PROJECT_ZIP} ({p_size:,} bytes)")
    print(f"Workspace ZIP: {WORKSPACE_ZIP} ({w_size:,} bytes)")
    print(f"Total files in archive: {file_count}")
    print(f"Required files missing: {missing if missing else 'None (All present)'}")
    print(f"Forbidden files present: {forbidden_present if forbidden_present else 'None (Clean)'}")

    if missing:
        raise RuntimeError(f"Missing required files: {missing}")

if __name__ == "__main__":
    package_and_verify()
