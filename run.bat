@echo off
chcp 65001 >nul
title Like-DD Dev Server
color 0A

echo ============================================
echo    Like-DD - Development Server
echo ============================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Node.js not found! Please install Node.js first.
    echo Download: https://nodejs.org/
    pause
    exit /b 1
)

:: Show Node.js version
echo [INFO] Node.js version:
node -v
echo.

:: Navigate to project directory
cd /d "%~dp0"

:: Check if node_modules exists
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        color 0C
        echo [ERROR] Failed to install dependencies!
        pause
        exit /b 1
    )
    echo.
    echo [OK] Dependencies installed successfully!
    echo.
)

:: Menu
:menu
cls
echo ============================================
echo    Like-DD - Development Server
echo ============================================
echo.
echo  [1] Start Dev Server (localhost)
echo  [2] Start Dev Server (Network/Host)
echo  [3] Build for Production
echo  [4] Preview Production Build
echo  [5] Install/Update Dependencies
echo  [6] Clear Cache (.nuxt, .output)
echo  [7] Open in Browser
echo  [8] Exit
echo.
set /p choice="Select option: "

if "%choice%"=="1" goto dev
if "%choice%"=="2" goto dev_host
if "%choice%"=="3" goto build
if "%choice%"=="4" goto preview
if "%choice%"=="5" goto install
if "%choice%"=="6" goto clear
if "%choice%"=="7" goto browser
if "%choice%"=="8" goto end

echo [ERROR] Invalid option!
timeout /t 2 >nul
goto menu

:dev
cls
echo ============================================
echo  Starting Dev Server (localhost)...
echo  URL: http://localhost:3000
echo  Press Ctrl+C to stop
echo ============================================
echo.
call npm run dev
pause
goto menu

:dev_host
cls
echo ============================================
echo  Starting Dev Server (Network)...
echo  Press Ctrl+C to stop
echo ============================================
echo.
call npm run dev -- --host
pause
goto menu

:build
cls
echo ============================================
echo  Building for Production...
echo ============================================
echo.
call npm run build
if %errorlevel% equ 0 (
    echo.
    echo [OK] Build completed successfully!
) else (
    echo.
    echo [ERROR] Build failed!
)
pause
goto menu

:preview
cls
echo ============================================
echo  Starting Production Preview...
echo  Press Ctrl+C to stop
echo ============================================
echo.
call npm run preview
pause
goto menu

:install
cls
echo ============================================
echo  Installing/Updating Dependencies...
echo ============================================
echo.
call npm install
if %errorlevel% equ 0 (
    echo.
    echo [OK] Dependencies updated successfully!
) else (
    echo.
    echo [ERROR] Failed to install dependencies!
)
pause
goto menu

:clear
cls
echo ============================================
echo  Clearing Cache...
echo ============================================
echo.
if exist ".nuxt" (
    rmdir /s /q ".nuxt"
    echo [OK] Removed .nuxt
)
if exist ".output" (
    rmdir /s /q ".output"
    echo [OK] Removed .output
)
if exist "node_modules\.cache" (
    rmdir /s /q "node_modules\.cache"
    echo [OK] Removed node_modules\.cache
)
echo.
echo [OK] Cache cleared!
pause
goto menu

:browser
start http://localhost:3000
goto menu

:end
echo.
echo Goodbye!
timeout /t 2 >nul
exit /b 0
