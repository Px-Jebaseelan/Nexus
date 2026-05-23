@echo off
TITLE Nexus DevOps Launcher
echo 🚀 Starting Nexus Ecosystem...

:: Start Backend in a new window
start "Nexus Backend" cmd /c "cd backend && npm run dev"

:: Start Frontend in a new window
start "Nexus Frontend" cmd /c "cd frontend && npm run dev"

echo ✨ Servers are initializing.
echo 🖥️ Backend: http://localhost:5000
echo 🌐 Frontend: http://localhost:5173
echo.
echo 💡 Reminder: Ensure MongoDB is running and Google OAuth origins are whitelisted.
echo.
pause
