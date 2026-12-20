@echo off
cd /d "%~dp0"
title TidalSync - Serveur
where node >nul 2>nul || (echo Node.js est introuvable. Telecharge-le sur https://nodejs.org puis relance ce fichier. & pause & exit /b)
node server.js
pause
