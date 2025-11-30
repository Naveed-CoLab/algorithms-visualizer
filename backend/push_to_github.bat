@echo off
REM Script to push only the backend folder to GitHub
REM Usage: push_to_github.bat

echo 🚀 Pushing backend to GitHub...
echo.

REM Navigate to project root (assuming script is in backend folder)
cd ..

REM Check if git is initialized
if not exist ".git" (
    echo ❌ Not a git repository. Initializing...
    git init
    git remote add origin https://github.com/Naveed-CoLab/algorithm-visualizer.git
)

REM Check if remote exists
git remote | findstr /C:"origin" >nul
if errorlevel 1 (
    echo ❌ Remote 'origin' not found. Adding...
    git remote add origin https://github.com/Naveed-CoLab/algorithm-visualizer.git
)

REM Add backend files
echo 📦 Adding backend files...
git add backend/

REM Commit
echo 💾 Committing changes...
git commit -m "Add backend for Render deployment"

REM Push to GitHub
echo ⬆️  Pushing to GitHub...
git push -u origin main

echo.
echo ✅ Backend pushed to GitHub successfully!
echo 🌐 Now you can deploy on Render using the repository.
pause

