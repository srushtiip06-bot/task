#!/bin/bash
# LIMA Project Dependencies Installation Script
# This script installs all dependencies for all LIMA projects in one command

echo -e "\033[0;32m🚀 Starting LIMA Dependencies Installation...\033[0m"
echo -e "\033[0;33m=================================================\033[0m"

# Function to install dependencies in a directory
install_project_dependencies() {
    local project_name="$1"
    local project_path="$2"

    echo -e "\033[0;36m📦 Installing dependencies for $project_name...\033[0m"
    echo -e "\033[0;37m   Path: $project_path\033[0m"

    if [ -d "$project_path" ]; then
        cd "$project_path" || return 1
        if npm install; then
            echo -e "\033[0;32m✅ Successfully installed dependencies for $project_name\033[0m"
        else
            echo -e "\033[0;31m❌ Failed to install dependencies for $project_name\033[0m"
        fi
    else
        echo -e "\033[0;33m⚠️  Project directory not found: $project_path\033[0m"
    fi

    echo ""
}

# Get the root directory (where this script is located)
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$script_dir" || exit 1

echo -e "\033[0;37m📂 Root Directory: $script_dir\033[0m"
echo ""

# Install dependencies for each project
install_project_dependencies "React Frontend" "light-bootstrap-dashboard-react"
install_project_dependencies "Consolve API" "consolve-api"
install_project_dependencies "LIMA API" "lima-api"

echo -e "\033[0;33m=================================================\033[0m"
echo -e "\033[0;32m🎉 Dependencies installation completed!\033[0m"
echo ""
echo -e "\033[0;36mTo run the projects:\033[0m"
echo -e "\033[0;37m  - React Frontend: cd light-bootstrap-dashboard-react && npm start\033[0m"
echo -e "\033[0;37m  - Consolve API: cd consolve-api && npm start\033[0m"
echo -e "\033[0;37m  - LIMA API: cd lima-api && npm start\033[0m"
echo ""
echo -e "\033[0;32mHappy coding! 🚀\033[0m"

cd "$script_dir" || exit 1
