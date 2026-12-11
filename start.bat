@echo off
title TRI-Table POS
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8080/index.html
  python -m http.server 8080
) else (
  echo Python nahi mila. index.html browser mein khul rahi hai.
  start "" "%~dp0index.html"
  pause
)
