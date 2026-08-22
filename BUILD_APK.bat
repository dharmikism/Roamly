@echo off
setlocal EnableExtensions
cd /d "%~dp0"
if not defined ANDROID_HOME if exist "%LOCALAPPDATA%\Android\Sdk" set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not defined ANDROID_SDK_ROOT if defined ANDROID_HOME set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
if not defined GRADLE_USER_HOME if defined USERPROFILE set "GRADLE_USER_HOME=%USERPROFILE%\.gradle"
echo ========================================
echo   Roamly Android APK Builder
echo ========================================
if not exist node_modules (
  echo [1/5] Installing dependencies...
  call npm install
  if errorlevel 1 goto :error
) else (
  echo [1/5] Dependencies already installed.
)
echo [2/5] Building mobile web app...
call npm run build
if errorlevel 1 goto :error
if not exist android\gradlew.bat (
  echo [3/5] Creating Android project...
  call npx cap add android
  if errorlevel 1 goto :error
) else (
  echo [3/5] Android project already exists.
)
echo [4/5] Syncing Capacitor...
call npx cap sync android
if errorlevel 1 goto :error
echo [5/5] Building debug APK...
pushd android
call gradlew.bat assembleDebug
if errorlevel 1 (popd & goto :error)
popd
copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "Roamly-debug.apk" >nul
if errorlevel 1 goto :error
echo.
echo SUCCESS: Roamly-debug.apk created in this folder.
pause
exit /b 0
:error
echo.
echo BUILD FAILED. Check the error above. Android Studio SDK and Java must be installed.
pause
exit /b 1
