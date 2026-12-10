@echo off
title ECOCYCLE - SIH26229 Full Stack Launcher
echo ======================================================================
echo    ECOCYCLE - Bringing Informal Collectors into Formal Chain
echo    Smart India Hackathon (SIH26229)
echo ======================================================================
echo.

echo [1/2] Starting Python FastAPI Backend Server on http://127.0.0.1:8000 ...
start "EcoCycle - FastAPI Backend" cmd /k "cd /d %~dp0backend && python main.py"

echo [2/2] Starting React + Vite Frontend on http://localhost:5173 ...
start "EcoCycle - React Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ======================================================================
echo Backend API Docs: http://127.0.0.1:8000/docs
echo Web Application: http://localhost:5173
echo ======================================================================
echo System is launching in separate terminal windows.
pause
