@echo off
rem ---------------------------------------------------------
rem DPDP Nexus – Backend launcher (Windows)
rem ---------------------------------------------------------
set "HOST=127.0.0.1"
set "PORT=8080"
cd /d "%~dp0"
python backend\server.py
