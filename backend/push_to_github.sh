#!/bin/bash

# Script to push only the backend folder to GitHub
# Usage: ./push_to_github.sh

echo "🚀 Pushing backend to GitHub..."
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Not a git repository. Initializing..."
    git init
    git remote add origin https://github.com/Naveed-CoLab/algorithm-visualizer.git
fi

# Check if remote exists
if ! git remote | grep -q "origin"; then
    echo "❌ Remote 'origin' not found. Adding..."
    git remote add origin https://github.com/Naveed-CoLab/algorithm-visualizer.git
fi

# Add backend files
echo "📦 Adding backend files..."
git add backend/

# Commit
echo "💾 Committing changes..."
git commit -m "Add backend for Render deployment"

# Push to GitHub
echo "⬆️  Pushing to GitHub..."
git push -u origin main

echo ""
echo "✅ Backend pushed to GitHub successfully!"
echo "🌐 Now you can deploy on Render using the repository."

