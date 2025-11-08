# LIMA Project Dependencies Installation Script
# This script installs all dependencies for all LIMA projects in one command

Write-Host "🚀 Starting LIMA Dependencies Installation..." -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Yellow

# Function to install dependencies in a directory
function Install-ProjectDependencies {
    param (
        [string]$ProjectName,
        [string]$ProjectPath
    )

    Write-Host "📦 Installing dependencies for $ProjectName..." -ForegroundColor Cyan
    Write-Host "   Path: $ProjectPath" -ForegroundColor Gray

    if (Test-Path $ProjectPath) {
        Set-Location $ProjectPath
        try {
            npm install
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ Successfully installed dependencies for $ProjectName" -ForegroundColor Green
            } else {
                Write-Host "❌ Failed to install dependencies for $ProjectName" -ForegroundColor Red
            }
        }
        catch {
            Write-Host "❌ Error installing dependencies for $ProjectName`: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "⚠️  Project directory not found: $ProjectPath" -ForegroundColor Yellow
    }

    Write-Host ""
}

# Get the root directory (where this script is located)
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $rootDir

Write-Host "📂 Root Directory: $rootDir" -ForegroundColor Gray
Write-Host ""

# Install dependencies for each project
Install-ProjectDependencies "React Frontend" "light-bootstrap-dashboard-react"
Install-ProjectDependencies "Consolve API" "consolve-api"
Install-ProjectDependencies "LIMA API" "lima-api"

Write-Host "=================================================" -ForegroundColor Yellow
Write-Host "🎉 Dependencies installation completed!" -ForegroundColor Green
Write-Host ""
Write-Host "To run the projects:" -ForegroundColor Cyan
Write-Host "  - React Frontend: cd light-bootstrap-dashboard-react && npm start" -ForegroundColor White
Write-Host "  - Consolve API: cd consolve-api && npm start" -ForegroundColor White
Write-Host "  - LIMA API: cd lima-api && npm start" -ForegroundColor White
Write-Host ""
Write-Host "Happy coding! 🚀" -ForegroundColor Green

Set-Location $rootDir
