"""DPDP Nexus — FastAPI Enterprise Application for Render Deployment.

Combines the DPDP Act 2023 compliance assessment engine, SQLite persistence,
AI agent orchestration, evidence vault, and the static single-page frontend.
"""
from __future__ import annotations

import io
import json
import os
import sys
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Optional

from fastapi import FastAPI, Request, Response, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

# Resolve paths
APP_DIR = Path(__file__).resolve().parent
STATIC_DIR = APP_DIR / "static"
DOWNLOADS_DIR = STATIC_DIR / "downloads"

# Ensure directories exist
STATIC_DIR.mkdir(parents=True, exist_ok=True)
DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)

# Import backend engine
try:
    from app import engine
except ImportError:
    import engine  # type: ignore


class DummySocket:
    """In-memory socket adapter to invoke the proven Handler in-process."""
    def __init__(self, raw: bytes):
        self._rfile = io.BytesIO(raw)
        self._wfile = io.BytesIO()

    def makefile(self, mode: str, *args: Any, **kwargs: Any) -> io.BytesIO:
        return self._rfile if "r" in mode else self._wfile

    def sendall(self, data: bytes) -> None:
        self._wfile.write(data)


def dispatch_engine_request(
    method: str,
    path_with_query: str,
    body: bytes = b"",
    headers: Optional[dict[str, str]] = None,
) -> Response:
    """Dispatches HTTP request directly into engine.Handler in-memory."""
    hdrs = dict(headers or {})
    if body and "Content-Length" not in hdrs and "content-length" not in hdrs:
        hdrs["Content-Length"] = str(len(body))

    header_str = "".join(f"{k}: {v}\r\n" for k, v in hdrs.items())
    raw = f"{method} {path_with_query} HTTP/1.1\r\nHost: localhost\r\n{header_str}\r\n".encode("latin-1") + body

    sock = DummySocket(raw)
    engine.Handler(sock, ("127.0.0.1", 8000), None)
    raw_output = sock._wfile.getvalue()

    parts = raw_output.split(b"\r\n\r\n", 1)
    header_lines = parts[0].split(b"\r\n")

    status_parts = header_lines[0].split(b" ", 2)
    status_code = int(status_parts[1]) if len(status_parts) > 1 else 200

    resp_headers: dict[str, str] = {}
    for line in header_lines[1:]:
        if b":" in line:
            k, v = line.split(b":", 1)
            k_clean = k.decode("latin-1").strip()
            if k_clean.lower() not in ("server", "date", "content-length"):
                resp_headers[k_clean] = v.decode("latin-1").strip()

    resp_body = parts[1] if len(parts) > 1 else b""
    media_type = resp_headers.get("Content-Type", "application/json")

    return Response(
        content=resp_body,
        status_code=status_code,
        headers=resp_headers,
        media_type=media_type,
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite database schema and catalogs
    engine.init_db()
    print("[DPDP NEXUS] SQLite Compliance Vault & Catalog initialized successfully.")
    yield


app = FastAPI(
    title="DPDP Nexus — AI Privacy Intelligence Platform",
    description="Evidence-driven website privacy readiness assessment, compliance governance, and browser extension API under the Digital Personal Data Protection Act, 2023 (India).",
    version="4.1.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# API Routes
# ---------------------------------------------------------------------------

@app.get("/health", summary="Health check endpoint")
async def health_check():
    """Returns platform operational health and engine status."""
    return {
        "status": "ok",
        "ok": True,
        "database": "sqlite",
        "engine": "FastAPI + DPDP Compliance Engine",
        "version": "4.1.0",
        "timestamp": engine.now_iso(),
        "features": [
            "scanner",
            "statutory_rules",
            "docket_reports",
            "evidence_vault",
            "remediation",
            "digital_twin",
            "extension_api",
            "ai_agents",
        ],
    }


@app.api_route("/api/v1/{full_path:path}", methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"])
async def api_gateway(full_path: str, request: Request):
    """Unified API gateway routing directly to DPDP Nexus compliance engine."""
    method = request.method
    query_str = str(request.url.query)
    target_path = f"/api/v1/{full_path}"
    if query_str:
        target_path += f"?{query_str}"

    body = await request.body()
    hdrs = {k: v for k, v in request.headers.items() if k.lower() not in ("host", "content-length")}

    return dispatch_engine_request(method, target_path, body, hdrs)


# ---------------------------------------------------------------------------
# Static Frontend & Downloads Serving
# ---------------------------------------------------------------------------

@app.get("/", response_class=HTMLResponse, summary="DPDP Nexus Web Portal")
async def serve_index():
    """Serves the primary DPDP Nexus single-page application."""
    index_file = STATIC_DIR / "index.html"
    if index_file.exists():
        return HTMLResponse(content=index_file.read_text(encoding="utf-8"))
    return HTMLResponse("<h1>DPDP Nexus Engine Online</h1><p>Static index.html not yet installed.</p>")


@app.get("/download/{filename}", summary="Download application assets")
@app.get("/downloads/{filename}", summary="Download application assets (plural)")
async def download_file(filename: str):
    """Directly serves downloadable assets like APK and extension zip bundles."""
    target_file = DOWNLOADS_DIR / filename
    if not target_file.exists():
        # Check root or public download fallback
        alt = APP_DIR.parent / "public" / "download" / filename
        if alt.exists():
            target_file = alt
        else:
            raise HTTPException(status_code=404, detail=f"File {filename} not found.")

    media_type = "application/octet-stream"
    if filename.endswith(".apk"):
        media_type = "application/vnd.android.package-archive"
    elif filename.endswith(".zip"):
        media_type = "application/zip"

    return FileResponse(
        path=str(target_file),
        filename=filename,
        media_type=media_type,
    )


# Mount static directory for styles.css, app.js, images
if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", "8000").strip())
    host = os.environ.get("HOST", "0.0.0.0").strip()
    print(f"Starting DPDP Nexus on http://{host}:{port} ...")
    uvicorn.run("app.main:app", host=host, port=port, reload=False)
