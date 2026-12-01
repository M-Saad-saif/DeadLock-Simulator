@echo off
title Deadlock Simulator - OS Project
echo ========================================================
echo    DEADLOCK SIMULATOR - OS LAB PROJECT
echo    Interactive RAG Visualizer & Banker's Analyzer
echo ========================================================
echo.
cd /d "%~dp0"

if not exist "node_modules" (
    echo [1/2] Installing dependencies...
    call npm install
) else (
    echo [1/2] Dependencies already installed.
)

echo [2/2] Starting development server...
echo.
echo Opening browser at http://localhost:3000/ ...
start http://localhost:3000/
call npm run dev
pause
