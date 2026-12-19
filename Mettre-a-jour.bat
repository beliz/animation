@echo off
cd /d "%~dp0"
where git >nul 2>nul || (echo Git doit etre installe. & pause & exit /b 1)
if not exist ".git" (
  echo Ce dossier n'est pas un clone Git. Clone d'abord le depot GitHub.
  pause
  exit /b 1
)
git pull --ff-only
if errorlevel 1 (
  echo Mise a jour interrompue ; aucune modification locale n'a ete ecrasee volontairement.
  pause
  exit /b 1
)
echo Mise a jour terminee.
echo Si le studio tournait deja, ferme sa console puis relance-le.
pause
