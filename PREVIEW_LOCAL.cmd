@echo off
setlocal
cd /d "%~dp0"

echo.
echo Meu Diario IA - preview local
echo --------------------------------
echo.

if not exist "node_modules" (
  echo Instalando dependencias com cache local...
  call npm.cmd install --cache .\.npm-cache
  if errorlevel 1 (
    echo.
    echo Nao foi possivel instalar as dependencias.
    pause
    exit /b 1
  )
)

echo.
echo Abrindo em http://localhost:3001
echo Mantenha esta janela aberta enquanto usa a previa.
echo.

set NEXT_DIST_DIR=.next-preview-build
call npm.cmd run dev -- -p 3001

pause
