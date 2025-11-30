# Closest Pair Benchmark Backend

Python Flask service for accurate algorithm timing measurements.

## 🚀 Deployment on Render

This backend is configured for deployment on Render. See [DEPLOY.md](./DEPLOY.md) for detailed deployment instructions.

### Quick Deploy

1. Push backend to GitHub (use `push_to_github.sh` or `push_to_github.bat`)
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Create new Web Service
4. Connect GitHub repository
5. Use these settings:
   - **Build Command**: `cd backend && pip install -r requirements.txt`
   - **Start Command**: `cd backend && gunicorn app:app`
   - **Root Directory**: `backend` (if backend is in subdirectory)

## Local Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python app.py
```

The server will start on `http://127.0.0.1:5000`

## Production (with Gunicorn)

For production deployment:
```bash
gunicorn app:app
```

## API Endpoints

### POST /benchmark

Benchmarks both brute force and divide & conquer algorithms.

**Request:**
```json
{
  "data_string": "6394.27,250.11;2750.29,2232.11;..."
}
```

**Response:**
```json
{
  "brute_force_ms": 3.8517,
  "divide_conquer_ms": 0.4689,
  "point_count": 101,
  "min_distance": 81.118,
  "success": true
}
```

### GET /health

Health check endpoint.

