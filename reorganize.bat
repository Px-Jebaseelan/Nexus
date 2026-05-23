@echo off
set SRC_DIR=C:\Users\Admin\Documents\project-management-main
set FRONTEND_DIR=%SRC_DIR%\frontend

mkdir "%FRONTEND_DIR%" 2>nul

robocopy "%SRC_DIR%\src" "%FRONTEND_DIR%\src" /E /MOVE /V
robocopy "%SRC_DIR%\public" "%FRONTEND_DIR%\public" /E /MOVE /V
move "%SRC_DIR%\index.html" "%FRONTEND_DIR%\"
move "%SRC_DIR%\package.json" "%FRONTEND_DIR%\"
move "%SRC_DIR%\package-lock.json" "%FRONTEND_DIR%\"
move "%SRC_DIR%\vite.config.js" "%FRONTEND_DIR%\"
move "%SRC_DIR%\eslint.config.js" "%FRONTEND_DIR%\"
move "%SRC_DIR%\.gitignore" "%FRONTEND_DIR%\"
move "%SRC_DIR%\filestructure.txt" "%FRONTEND_DIR%\"

echo Done.
