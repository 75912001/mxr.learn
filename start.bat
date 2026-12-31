@echo off
setlocal
chcp 65001 >nul
title MXR Learn

set "MXR_NODE=node.exe"
if exist "%ProgramFiles%\nodejs\node.exe" (
  set "MXR_NODE=%ProgramFiles%\nodejs\node.exe"
) else (
  where.exe node.exe >nul 2>&1
  if errorlevel 1 (
    echo 找不到 Node.js。请安装带 npm 的 Node.js LTS 后再试。
    pause
    exit /b 1
  )
)
"%MXR_NODE%" "%~dp0start-labs.mjs"
set "MXR_EXIT=%ERRORLEVEL%"
pause
exit /b %MXR_EXIT%
