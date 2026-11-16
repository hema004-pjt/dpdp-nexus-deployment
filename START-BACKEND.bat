@echo off
title DPDP Nexus Backend Engine
cd /d "%~dp0"
echo Starting DPDP Nexus AI Assessment Engine on port 8000...
python backend\server.py
pause
