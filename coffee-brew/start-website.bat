@echo off
title COFFEE BREW - Local Development Server
echo Starting Coffee Brew Web Server...
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
