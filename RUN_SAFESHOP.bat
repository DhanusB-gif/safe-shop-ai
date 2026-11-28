@echo off
title SafeShop AI Launcher
color 0A
echo ========================================================
echo           SafeShop AI - Universal Product Detection
echo ========================================================
echo.
cd /d "%~dp0"

echo [1/3] Checking Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo ERROR: Node.js is not detected on your system!
    echo Please download and install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [2/3] Checking dependencies...
if not exist "node_modules\" (
    echo First-time setup: installing dependencies...
    call npm.cmd install --legacy-peer-deps
) else (
    echo Dependencies are already installed.
)

echo.
echo [3/3] Starting SafeShop AI Full-Stack Server...
echo.
echo ========================================================
echo Web App URL: http://localhost:3000
echo Keep this window open while using the website.
echo ========================================================
echo.

timeout /t 3 /nobreak >nul
start "" "http://localhost:3000"
call npm.cmd start

pause
