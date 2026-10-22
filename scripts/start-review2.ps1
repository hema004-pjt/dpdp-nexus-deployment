$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)
Write-Host "Starting DPDP Nexus Phase 3 backend on http://localhost:8000" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PWD'; python backend/server.py"
Write-Host "Starting DPDP Nexus Phase 3 frontend on http://localhost:3000" -ForegroundColor Green
npm run dev
