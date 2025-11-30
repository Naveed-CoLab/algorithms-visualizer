# Gunicorn configuration file for production deployment
import multiprocessing

# Server socket
bind = "0.0.0.0:{}".format(int(os.environ.get("PORT", 5000)))
backlog = 2048

# Worker processes
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "sync"
worker_connections = 1000
timeout = 30
keepalive = 2

# Logging
accesslog = "-"
errorlog = "-"
loglevel = "info"

# Process naming
proc_name = "algorithm-visualizer-backend"

# Server mechanics
daemon = False
pidfile = None
umask = 0
user = None
group = None
tmp_upload_dir = None

