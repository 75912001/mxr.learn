@echo off
chcp 65001 >nul
title MXR · 小学三年级英语互动实验室
cd /d "%~dp0"

if not exist "node_modules" (
  echo [首次启动] 正在安装本地依赖，请稍候...
  call npm install
)

echo.
echo 正在启动 MXR · 小学三年级英语互动实验室...
echo 提示：关闭此窗口将停止本地服务；学习记录会自动保存在 data\learning-store.json
echo.

start "" "http://localhost:5174"
call npm run dev
pause
