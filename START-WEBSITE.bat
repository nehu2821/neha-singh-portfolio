@echo off
title Neha Singh Portfolio
cd /d "%~dp0"
echo.
echo  ==========================================
echo     Neha Singh Portfolio - Starting...
echo  ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  [X] Node.js install nahi hai.
  echo      https://nodejs.org se LTS version install karein,
  echo      computer restart karein, phir ye file dobara chalayein.
  echo.
  start https://nodejs.org
  pause
  exit /b
)

if not exist "node_modules" (
  echo  [1/2] Pehli baar setup ho raha hai, 1-2 minute lagenge...
  call npm install
  if errorlevel 1 (
    echo  [X] npm install fail hua. Internet check karke dobara try karein.
    pause
    exit /b
  )
)

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo  [i] .env file ban gayi. Admin password badalne ke liye .env ko Notepad mein kholein.
)

echo.
echo  [OK] Website khul rahi hai: http://localhost:3000
echo  [OK] Admin panel:           http://localhost:3000/admin
echo.
echo  Band karne ke liye ye window band kar dein (ya Ctrl + C).
echo.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:3000"
call npm start
pause
