@echo off
title Ensayo de Teclado
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0programa\servidor.ps1"
if errorlevel 1 pause
