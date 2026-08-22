@echo off
setlocal
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 goto :error
)
echo Starting Roamly...
call npm run dev
exit /b 0
:error
echo.
echo Setup failed. Check Node.js/npm and your internet connection.
pause
exit /b 1
