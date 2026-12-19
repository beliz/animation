@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js doit etre installe. & pause & exit /b 1)
where ffmpeg >nul 2>nul || (echo FFmpeg doit etre installe dans le PATH. & pause & exit /b 1)
node server.mjs --open
pause
