@echo off
REM LIMA Project Dependencies Installation Script
REM This batch file installs all dependencies for all LIMA projects in one command

echo 🚀 Starting LIMA Dependencies Installation...
echo =================================================

REM Function to install dependencies in a directory
:install_project
set "project_name=%~1"
set "project_path=%~2"

echo 📦 Installing dependencies for %project_name%...
echo    Path: %project_path%

if exist "%project_path%" (
    cd /d "%project_path%"
    npm install
    if %errorlevel% equ 0 (
        echo ✅ Successfully installed dependencies for %project_name%
    ) else (
        echo ❌ Failed to install dependencies for %project_name%
    )
) else (
    echo ⚠️  Project directory not found: %project_path%
)

echo.
goto :eof

REM Get the root directory (where this script is located)
cd /d "%~dp0"

echo 📂 Root Directory: %cd%
echo.

REM Install dependencies for each project
call :install_project "React Frontend" "light-bootstrap-dashboard-react"
call :install_project "Consolve API" "consolve-api"
call :install_project "LIMA API" "lima-api"

echo =================================================
echo 🎉 Dependencies installation completed!
echo.
echo To run the projects:
echo   - React Frontend: cd light-bootstrap-dashboard-react && npm start
echo   - Consolve API: cd consolve-api && npm start
echo   - LIMA API: cd lima-api && npm start
echo.
echo Happy coding! 🚀

cd /d "%~dp0"
pause
