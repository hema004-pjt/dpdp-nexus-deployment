#!/usr/bin/env python3
"""Package a clean ZIP release of DPDP Nexus excluding build caches and dependencies."""
import os
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUTPUT_ZIP = ROOT.parent / "DPDP-Nexus-Phase4-Complete.zip"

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

def make_clean_zip():
    print(f"Packaging {ROOT} -> {OUTPUT_ZIP}")
    file_count = 0
    with zipfile.ZipFile(OUTPUT_ZIP, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(ROOT):
            # Prune excluded directories
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS and not d.startswith(".")]
            for file in files:
                if file in EXCLUDE_FILES or any(file.endswith(ext) for ext in EXCLUDE_EXTS):
                    continue
                file_path = Path(root) / file
                rel_path = file_path.relative_to(ROOT)
                zf.write(file_path, arcname=str(rel_path))
                file_count += 1

    size_mb = OUTPUT_ZIP.stat().st_size / (1024 * 1024)
    print(f"Packaged {file_count} files into {OUTPUT_ZIP.name} ({size_mb:.2f} MB)")

if __name__ == "__main__":
    make_clean_zip()
