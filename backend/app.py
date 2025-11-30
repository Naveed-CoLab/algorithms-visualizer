from flask import Flask, request, jsonify
from flask_cors import CORS
import time
import math
import os

app = Flask(__name__)
# Allow all origins for production (you can restrict this to your frontend domain)
CORS(app, resources={r"/*": {"origins": "*"}})

# --- Helper Functions ---

def distance(p1, p2):
    """Calculate Euclidean distance between two points"""
    return math.sqrt((p1[0] - p2[0])**2 + (p1[1] - p2[1])**2)

def brute_force_java(points):
    """Brute force algorithm to find minimum distance"""
    min_dist = float('inf')
    n = len(points)
    
    for i in range(n):
        for j in range(i + 1, n):
            dist = distance(points[i], points[j])
            if dist < min_dist:
                min_dist = dist
    
    return min_dist

def strip_closest_java(strip, d):
    """Find closest points in strip"""
    min_dist = d
    strip_sorted = sorted(strip, key=lambda p: p[1])  # Sort by y-coordinate
    
    for i in range(len(strip_sorted)):
        for j in range(i + 1, len(strip_sorted)):
            if (strip_sorted[j][1] - strip_sorted[i][1]) >= min_dist:
                break
            dist = distance(strip_sorted[i], strip_sorted[j])
            if dist < min_dist:
                min_dist = dist
    
    return min_dist

def closest_pair_recursive_pure(points_sorted_by_x):
    """Pure Divide & Conquer algorithm without any overhead"""
    n = len(points_sorted_by_x)
    
    # Base case: use brute force for small arrays
    if n <= 3:
        return brute_force_java(points_sorted_by_x)
    
    # Divide points into two halves
    mid = n // 2
    mid_point = points_sorted_by_x[mid]
    left_half = points_sorted_by_x[:mid]
    right_half = points_sorted_by_x[mid:]
    
    # Recursively find smallest distances in both halves
    dl = closest_pair_recursive_pure(left_half)
    dr = closest_pair_recursive_pure(right_half)
    
    # Find the smaller of two distances
    d = min(dl, dr)
    
    # Build strip of points closer than d to dividing line
    strip = []
    for point in points_sorted_by_x:
        if abs(point[0] - mid_point[0]) < d:
            strip.append(point)
    
    # Find closest points in strip
    strip_min = strip_closest_java(strip, d)
    final_dist = min(d, strip_min)
    
    return final_dist

def divide_and_conquer(points):
    """Divide & Conquer algorithm with sorting included"""
    sorted_points = sorted(points, key=lambda p: p[0])  # Sort by x-coordinate
    return closest_pair_recursive_pure(sorted_points)

# --- Benchmark Helper ---

def measure_algo(algo_func, points, iterations=1000):
    """Measure algorithm execution time using batch timing"""
    # Warm up
    algo_func(points[:min(10, len(points))])
    
    # Run multiple iterations and calculate average
    start = time.perf_counter()
    for _ in range(iterations):
        algo_func(points)
    end = time.perf_counter()
    
    # Return average time in milliseconds
    return ((end - start) / iterations) * 1000

def measure_best_of_batches(algo_func, points, batch_size=2000, num_batches=5):
    """Measure using 'Best of 5 Batches' approach for stable results"""
    # Warm up
    algo_func(points[:min(10, len(points))])
    
    best_avg_time = float('inf')
    
    for batch in range(num_batches):
        start = time.perf_counter()
        
        # Run algorithm batch_size times in this batch
        for _ in range(batch_size):
            algo_func(points)
        
        end = time.perf_counter()
        avg_time = ((end - start) / batch_size) * 1000  # Convert to milliseconds
        
        # Only keep the fastest batch (ignoring lag spikes)
        if avg_time < best_avg_time:
            best_avg_time = avg_time
    
    return best_avg_time

@app.route('/benchmark', methods=['POST'])
def benchmark():
    """Endpoint to benchmark closest pair algorithms"""
    data = request.json
    
    if not data or 'data_string' not in data:
        return jsonify({"error": "Missing 'data_string' in request"}), 400
    
    raw_string = data.get('data_string', '')
    
    # Parse data string
    points = []
    try:
        for item in raw_string.split(';'):
            item = item.strip()
            if item:
                parts = item.split(',')
                if len(parts) == 2:
                    x, y = map(float, parts)
                    points.append((x, y))
    except Exception as e:
        return jsonify({"error": f"Invalid format: {str(e)}"}), 400
    
    if len(points) == 0:
        return jsonify({"error": "No valid points found"}), 400
    
    # Run benchmarks using "Best of 5 Batches" approach for stable results
    try:
        bf_time = measure_best_of_batches(brute_force_java, points, batch_size=1000, num_batches=5)
        dc_time = measure_best_of_batches(divide_and_conquer, points, batch_size=1000, num_batches=5)
        
        # Also calculate the actual closest pair distance for verification
        sorted_points = sorted(points, key=lambda p: p[0])
        min_distance = closest_pair_recursive_pure(sorted_points)
        
        return jsonify({
            "brute_force_ms": round(bf_time, 5),
            "divide_conquer_ms": round(dc_time, 5),
            "point_count": len(points),
            "min_distance": round(min_distance, 4),
            "success": True
        })
    except Exception as e:
        return jsonify({"error": f"Benchmark failed: {str(e)}", "success": False}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "ok", "service": "closest-pair-benchmark"})

if __name__ == '__main__':
    # Get port from environment variable (Render provides this) or default to 5000
    port = int(os.environ.get('PORT', 5000))
    # Use 0.0.0.0 to allow external connections (required for Render)
    host = os.environ.get('HOST', '0.0.0.0')
    debug = os.environ.get('FLASK_ENV') == 'development'
    
    print(f"Starting Flask server on http://{host}:{port}")
    print("Make sure to install dependencies: pip install flask flask-cors")
    app.run(debug=debug, port=port, host=host)

