#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
python3 backend/server.py &
BACKEND_PID=$!
trap 'kill $BACKEND_PID 2>/dev/null || true' EXIT
exec npm run dev
