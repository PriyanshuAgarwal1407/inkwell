@echo off
setlocal EnableExtensions
title Inkwell Blog App
cd /d "%~dp0"

set "ROOT=%cd%"
set "BACKEND_PORT=5000"
set "FRONTEND_PORT=5173"
set "BACKEND_URL=http://localhost:%BACKEND_PORT%"
set "FRONTEND_URL=http://localhost:%FRONTEND_PORT%"
set "STARTED_BACKEND=0"
set "STARTED_FRONTEND=0"

echo.
echo  ========================================
echo   Inkwell — Full-Stack Blog App
echo   Priyanshu Agarwal (28240156)
echo  ========================================
echo.

if not exist "%ROOT%\backend\package.json" (
  echo  [ERROR] Backend project files are missing.
  echo.
  pause
  exit /b 1
)

if not exist "%ROOT%\frontend\package.json" (
  echo  [ERROR] Frontend project files are missing.
  echo.
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo  [ERROR] Node.js is not installed or not on PATH.
  echo          Install from https://nodejs.org and try again.
  echo.
  pause
  exit /b 1
)

where pnpm >nul 2>&1
if errorlevel 1 (
  echo  [ERROR] pnpm is not available.
  echo          Install it with: npm install -g pnpm
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set "NODE_VER=%%v"
echo  Node: %NODE_VER%
echo  Root: %ROOT%
echo.

if not exist "%ROOT%\backend\.env" (
  if exist "%ROOT%\backend\.env.example" (
    echo  [WARN] backend\.env missing — copying from .env.example
    copy /y "%ROOT%\backend\.env.example" "%ROOT%\backend\.env" >nul
    if errorlevel 1 (
      echo  [ERROR] Could not create backend\.env.
      pause
      exit /b 1
    )
    echo         Edit backend\.env and set MONGO_URI + JWT_SECRET.
  ) else (
    echo  [ERROR] backend\.env is missing.
    pause
    exit /b 1
  )
)

if not exist "%ROOT%\frontend\.env" (
  if exist "%ROOT%\frontend\.env.example" (
    echo  [INFO] frontend\.env missing — copying from .env.example
    copy /y "%ROOT%\frontend\.env.example" "%ROOT%\frontend\.env" >nul
    if errorlevel 1 (
      echo  [ERROR] Could not create frontend\.env.
      pause
      exit /b 1
    )
  )
)

if not exist "%ROOT%\node_modules\.pnpm\" (
  echo  [SETUP] Installing workspace dependencies with pnpm...
  call pnpm install
  if errorlevel 1 (
    echo  [ERROR] Workspace install failed.
    pause
    exit /b 1
  )
  echo.
)

call :port_in_use %BACKEND_PORT%
if not errorlevel 1 (
  echo  [SKIP ] Backend already running on %BACKEND_URL%
) else (
  echo  [START] Backend API  -^> %BACKEND_URL%
  start "Inkwell Backend" /D "%ROOT%\backend" cmd /k "title Inkwell Backend && pnpm dev"
  set "STARTED_BACKEND=1"
  echo  [WAIT ] Giving API a moment to boot...
  call :sleep 3
)

call :port_in_use %FRONTEND_PORT%
if not errorlevel 1 (
  echo  [SKIP ] Frontend already running on %FRONTEND_URL%
) else (
  echo  [START] Frontend UI  -^> %FRONTEND_URL%
  start "Inkwell Frontend" /D "%ROOT%\frontend" cmd /k "title Inkwell Frontend && pnpm dev"
  set "STARTED_FRONTEND=1"
  echo  [WAIT ] Waiting for Vite...
  call :sleep 5
)

echo  [OPEN ] Browser      -^> %FRONTEND_URL%
start "" "%FRONTEND_URL%"

echo.
echo  ----------------------------------------
echo   Backend : %BACKEND_URL%/api/health
echo   App     : %FRONTEND_URL%
echo   Demo    : priyanshu@gmail.com / password123
echo.
if "%STARTED_BACKEND%"=="1" (
  echo   Backend window opened — close it to stop the API.
) else (
  echo   Backend was already running — left as-is.
)
if "%STARTED_FRONTEND%"=="1" (
  echo   Frontend window opened — close it to stop the UI.
) else (
  echo   Frontend was already running — left as-is.
)
echo.
echo   Optional: pnpm seed  ^|  pnpm test:api
echo  ----------------------------------------
echo.
pause
exit /b 0

:port_in_use
netstat -ano 2>nul | findstr /R /C:":%~1 .*LISTENING" >nul
exit /b %errorlevel%

:sleep
powershell -NoProfile -Command "Start-Sleep -Seconds %~1" 2>nul
if errorlevel 1 ping -n %~1 127.0.0.1 >nul
exit /b 0
