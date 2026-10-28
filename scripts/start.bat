@echo off
setlocal

set "ROOT=%~dp0.."
set "BACKEND_PORT=8000"
set "FRONTEND_PORT=3002"

echo Starting DocuMind...
echo Backend: http://localhost:%BACKEND_PORT%
echo Frontend: http://localhost:%FRONTEND_PORT%

REM Start backend in a new window
start "DocuMind Backend" cmd /k "cd /d %ROOT%\backend && .venv\Scripts\activate && uvicorn app.main:app --reload --port %BACKEND_PORT%"

REM Start frontend in a new window
start "DocuMind Frontend" cmd /k "cd /d %ROOT%\frontend && set PORT=%FRONTEND_PORT% && set NEXT_PUBLIC_API_URL=http://localhost:%BACKEND_PORT% && npm run dev"

echo.
echo Both services launched in separate windows.
echo Close those windows to stop.
pause
