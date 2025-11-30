# Deployment Guide for Render

This guide explains how to deploy the Algorithm Visualizer Backend to Render.

## Prerequisites

1. A GitHub account
2. A Render account (sign up at https://render.com)
3. The backend code pushed to GitHub

## Deployment Steps

### 1. Push Backend to GitHub

The backend folder should be in the root of your repository or in a `backend` subdirectory.

### 2. Deploy on Render

#### Option A: Using Render Dashboard

1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repository: `Naveed-CoLab/algorithm-visualizer`
4. Configure the service:
   - **Name**: `algorithm-visualizer-backend`
   - **Environment**: `Python 3`
   - **Build Command**: `cd backend && pip install -r requirements.txt`
   - **Start Command**: `cd backend && gunicorn app:app`
   - **Root Directory**: `backend` (if backend is in a subdirectory)
5. Add environment variables:
   - `PORT`: Will be automatically set by Render
   - `FLASK_ENV`: `production` (optional)
6. Click "Create Web Service"

#### Option B: Using render.yaml (Infrastructure as Code)

1. The `render.yaml` file is already configured
2. Go to Render Dashboard → "New +" → "Blueprint"
3. Connect your GitHub repository
4. Render will automatically detect and use `render.yaml`

### 3. Update Frontend

After deployment, update your frontend to use the Render URL:

```javascript
// In src/hooks/useAlgorithm.js, update the fetch URL:
const response = await fetch('https://your-app-name.onrender.com/benchmark', {
  // ... rest of the code
})
```

### 4. Health Check

Test the deployment:
- Health endpoint: `https://your-app-name.onrender.com/health`
- Should return: `{"status": "ok", "service": "closest-pair-benchmark"}`

## Environment Variables

- `PORT`: Automatically set by Render (defaults to 5000 locally)
- `FLASK_ENV`: Set to `production` for production deployment
- `HOST`: Automatically set by Render (defaults to 0.0.0.0)

## Troubleshooting

1. **Build fails**: Check that `requirements.txt` has all dependencies
2. **Service won't start**: Check logs in Render dashboard
3. **CORS errors**: The app is configured to allow all origins. For production, restrict to your frontend domain.

## Local Testing

Test locally with production settings:
```bash
export PORT=5000
export FLASK_ENV=production
gunicorn app:app
```

