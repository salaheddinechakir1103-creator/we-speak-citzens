@echo off
chcp 65001 >nul
title Lancement - Maison de l'Oralite
cd /d "%~dp0"

echo.
echo  ===============================================
echo    Maison de l'Oralite - lancement du projet
echo  ===============================================
echo.

rem --- 1. Docker doit etre demarre -----------------------------------------
docker info >nul 2>&1
if errorlevel 1 (
  echo  [!] Docker n'est pas demarre.
  echo      Ouvrez Docker Desktop, attendez qu'il soit pret, puis relancez ce fichier.
  echo.
  pause
  exit /b 1
)

rem --- 2. La base de donnees ------------------------------------------------
echo  [1/3] Base de donnees PostgreSQL...
docker compose up -d postgres seq
if errorlevel 1 (
  echo  [!] La base n'a pas demarre.
  pause
  exit /b 1
)

rem --- 3. L'API (.NET), dans sa propre fenetre -----------------------------
echo  [2/3] API .NET sur http://localhost:5000 ...
start "API - ne pas fermer" cmd /k "cd /d "%~dp0src\Web.Api" && dotnet run --launch-profile http"

rem --- 4. Le site (React + Vite), dans sa propre fenetre -------------------
echo  [3/3] Site React sur http://localhost:5180 ...
set "NODE=node"
where node >nul 2>&1 || set "NODE=C:\Program Files\Microsoft Visual Studio\18\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe"
start "SITE - ne pas fermer" cmd /k "cd /d "%~dp0Front" && "%NODE%" node_modules\vite\bin\vite.js"

rem --- 5. Ouvrir le site quand l'API repond --------------------------------
echo.
echo  Attente de l'API (environ 30 secondes)...
:attente
timeout /t 3 >nul
curl -s -o nul http://localhost:5000/published-activities || goto attente

start "" http://localhost:5180
echo.
echo  Tout est pret : le site s'ouvre dans le navigateur.
echo.
echo  Pour tout arreter : fermez les fenetres "API" et "SITE".
echo.
pause
