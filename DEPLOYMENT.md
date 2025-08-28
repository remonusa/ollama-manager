# Deployment Guide

This guide covers different ways to deploy OllamaManager.

## Quick Start with Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd ollama/ver1
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Web GUI: http://localhost:5003
   - Ollama API: http://localhost:11434

## Local Development Setup

1. **Install Python 3.11+**
   ```bash
   # Ubuntu/Debian
   sudo apt update
   sudo apt install python3.11 python3.11-venv python3.11-pip
   
   # macOS
   brew install python@3.11
   
   # Windows
   # Download from https://python.org
   ```

2. **Create virtual environment**
   ```bash
   python3.11 -m venv venv
   source venv/bin/activate  # Linux/macOS
   # or
   venv\Scripts\activate     # Windows
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

5. **Start the application**
   ```bash
   python run.py
   ```

## Docker Deployment

### Build and Run Manually

1. **Build the image**
   ```bash
   docker build -t ollama-gui .
   ```

2. **Run the container**
   ```bash
   docker run -d \
  --name ollama-gui \
  -p 5003:5000 \
  -e OLLAMA_HOST=your-ollama-host \
  -e OLLAMA_PORT=11434 \
  ollama-gui
   ```

### Using Docker Compose

1. **Customize docker-compose.yml**
   ```yaml
   services:
     ollama-gui:
       build: .
       environment:
         - OLLAMA_HOST=your-ollama-host
         - OLLAMA_PORT=11434
   ```

2. **Start the service**
   ```bash
   docker-compose up -d ollama-gui
   ```

## Production Deployment

### Environment Variables

Set these environment variables for production:

```bash
FLASK_ENV=production
FLASK_DEBUG=False
SECRET_KEY=your-secure-secret-key
DATABASE_URL=postgresql://user:pass@host:port/db
OLLAMA_HOST=your-ollama-host
OLLAMA_PORT=11434
```

### Using Gunicorn

1. **Install Gunicorn**
   ```bash
   pip install gunicorn
   ```

2. **Create gunicorn.conf.py**
   ```python
   bind = "0.0.0.0:5003"
   workers = 4
   worker_class = "sync"
   worker_connections = 1000
   max_requests = 1000
   max_requests_jitter = 100
   timeout = 30
   keepalive = 2
   ```

3. **Start with Gunicorn**
   ```bash
   gunicorn -c gunicorn.conf.py run:app
   ```

### Using Systemd (Linux)

1. **Create service file**
   ```ini
   [Unit]
   Description=OllamaManager
   After=network.target
   
   [Service]
   Type=simple
   User=ollama
   WorkingDirectory=/opt/ollama-gui
   Environment=PATH=/opt/ollama-gui/venv/bin
   ExecStart=/opt/ollama-gui/venv/bin/gunicorn -c gunicorn.conf.py run:app
   Restart=always
   
   [Install]
   WantedBy=multi-user.target
   ```

2. **Enable and start service**
   ```bash
   sudo systemctl enable ollama-gui
   sudo systemctl start ollama-gui
   ```

## Reverse Proxy Setup

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://127.0.0.1:5003;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Apache Configuration

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    
    ProxyPreserveHost On
    ProxyPass / http://127.0.0.1:5003/
ProxyPassReverse / http://127.0.0.1:5003/
    
    RequestHeader set X-Forwarded-Proto "http"
    RequestHeader set X-Forwarded-Port "80"
</VirtualHost>
```

## SSL/HTTPS Setup

### Using Let's Encrypt

1. **Install Certbot**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   ```

2. **Obtain certificate**
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

3. **Auto-renewal**
   ```bash
   sudo crontab -e
   # Add: 0 12 * * * /usr/bin/certbot renew --quiet
   ```

### Using Self-Signed Certificate

1. **Generate certificate**
   ```bash
   openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
   ```

2. **Configure Flask**
   ```python
   app.run(ssl_context=('cert.pem', 'key.pem'))
   ```

## Monitoring and Logging

### Health Checks

The application provides a health check endpoint:

```bash
curl http://localhost:5003/health
```

### Log Rotation

Configure logrotate for production:

```bash
# /etc/logrotate.d/ollama-gui
/opt/ollama-gui/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 ollama ollama
    postrotate
        systemctl reload ollama-gui
    endscript
}
```

### Monitoring with Prometheus

Add metrics endpoint for monitoring:

```python
from prometheus_client import Counter, Histogram, generate_latest

# Add metrics
requests_total = Counter('http_requests_total', 'Total HTTP requests')
request_duration = Histogram('http_request_duration_seconds', 'HTTP request duration')

@app.route('/metrics')
def metrics():
    return generate_latest()
```

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Find process using port 5003
lsof -i :5003
# Kill process
kill -9 <PID>
   ```

2. **Database connection failed**
   - Check database is running
   - Verify connection string
   - Check firewall settings

3. **Ollama connection failed**
   - Verify Ollama is running
   - Check network connectivity
   - Verify host/port configuration

### Logs

Check application logs:

```bash
# Docker
docker logs ollama-gui

# Systemd
sudo journalctl -u ollama-gui -f

# Direct
tail -f logs/app.log
```

### Performance Tuning

1. **Increase worker processes**
   ```python
   # gunicorn.conf.py
   workers = multiprocessing.cpu_count() * 2 + 1
   ```

2. **Enable caching**
   ```python
   from flask_caching import Cache
   cache = Cache(app, config={'CACHE_TYPE': 'redis'})
   ```

3. **Database connection pooling**
   ```python
   # config.py
   SQLALCHEMY_ENGINE_OPTIONS = {
       'pool_size': 10,
       'pool_recycle': 3600,
       'pool_pre_ping': True
   }
   ```
