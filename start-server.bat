@echo off
rem 姓名：赵国庆  学号：24002120201
rem 文件：start-server.bat
rem 说明：双击运行，启动 Express 后端并托管前端页面（默认 http://localhost:3000）
chcp 65001 >nul
title 豆瓣模仿项目 - 启动服务
cd /d "%~dp0"

if not exist "backend\node_modules" (
  echo [1/2] 首次运行，正在安装后端依赖...
  call npm i --prefix backend
  if errorlevel 1 (
    echo.
    echo 依赖安装失败，请确认已安装 Node.js 24 及以上版本，然后重试。
    pause
    exit /b 1
  )
)

echo [2/2] 正在启动服务，稍后会自动打开浏览器...
start "" http://localhost:3000/index.html
echo.
echo 前台首页：http://localhost:3000/index.html
echo 后台入口：http://localhost:3000/admin/dashboard.html
echo 关闭本窗口即停止服务。
echo.
node backend\server.js

pause
