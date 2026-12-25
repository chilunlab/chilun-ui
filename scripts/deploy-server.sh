#!/usr/bin/env bash
set -euo pipefail

# Chilun UI (齿轮组件库) — Linux Server 1-Click Deploy & Update Script
# Supports Ubuntu / Debian / CentOS / Alibaba Cloud Linux
# Usage:
#   First deploy:
#     git clone https://gitee.com/chilunlab/chilun-ui.git /opt/chilun-ui
#     # create /opt/chilun-ui/.env (see .env.example)
#     sudo bash /opt/chilun-ui/scripts/deploy-server.sh
#   Subsequent updates:
#     cd /opt/chilun-ui && git pull && sudo bash scripts/deploy-server.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
NODE_REG="${NPM_REGISTRY:-https://registry.npmmirror.com}"

echo "=================================================="
echo "  Chilun UI Production Deploy -> $APP_DIR"
echo "=================================================="

echo "=== [1/7] Checking Node.js (>= 18) ==="
NEED_NODE=1
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -v | sed -E 's/^v([0-9]+).*/\1/')"
  if [[ "$NODE_MAJOR" -ge 18 ]]; then
    NEED_NODE=0
    echo "Found Node.js $(node -v)"
  fi
fi

if [[ "$NEED_NODE" -eq 1 ]]; then
  echo "Installing Node.js 20 LTS..."
  if command -v apt-get >/dev/null 2>&1; then
    apt-get update -y
    apt-get install -y ca-certificates curl gnupg
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
  elif command -v dnf >/dev/null 2>&1 || command -v yum >/dev/null 2>&1; then
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    (dnf install -y nodejs || yum install -y nodejs)
  else
    echo "[ERROR] Unsupported package manager. Install Node.js 20+ manually."
    exit 1
  fi
  echo "Installed Node.js $(node -v)"
fi

echo "=== [2/7] Checking memory / swap for Vite production build ==="
MEM_MB="$(awk '/MemTotal/ {printf "%d", $2/1024}' /proc/meminfo 2>/dev/null || echo 4096)"
SWAP_MB="$(awk '/SwapTotal/ {printf "%d", $2/1024}' /proc/meminfo 2>/dev/null || echo 0)"
echo "System RAM: ${MEM_MB}MB, Swap: ${SWAP_MB}MB"
if [[ $((MEM_MB + SWAP_MB)) -lt 3072 && ! -f /swapfile ]]; then
  echo "Total RAM+Swap < 3GB, creating 2GB /swapfile to prevent build OOM..."
  (fallocate -l 2G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none)
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo "2GB swap enabled."
fi

echo "=== [3/7] Checking .env configuration ==="
if [[ ! -f "$APP_DIR/.env" ]]; then
  cp "$APP_DIR/.env.example" "$APP_DIR/.env"
  chmod 600 "$APP_DIR/.env"
  echo "[WARN] Created $APP_DIR/.env from .env.example."
  echo "Please fill in MYSQL_PASSWORD, SMTP_*, and AUTH_SECRET in $APP_DIR/.env, then re-run this script."
  exit 1
fi

# Ensure production flags exist in .env
grep -q '^NODE_ENV=' "$APP_DIR/.env" || echo 'NODE_ENV=production' >> "$APP_DIR/.env"
grep -q '^SERVE_STATIC=' "$APP_DIR/.env" || echo 'SERVE_STATIC=true' >> "$APP_DIR/.env"
grep -q '^HOST=' "$APP_DIR/.env" || echo 'HOST=127.0.0.1' >> "$APP_DIR/.env"
chmod 600 "$APP_DIR/.env" || true

echo "=== [4/7] Installing dependencies & building frontend ==="
cd "$APP_DIR"
npm install --no-audit --no-fund --registry="$NODE_REG"
NODE_OPTIONS="--max-old-space-size=1536" npm run build

echo "=== [5/7] Configuring systemd service (chilun-ui) ==="
cat >/etc/systemd/system/chilun-ui.service <<EOF
[Unit]
Description=Chilun UI Library & Registry Server
After=network.target mysql.service

[Service]
Type=simple
WorkingDirectory=$APP_DIR
EnvironmentFile=$APP_DIR/.env
ExecStart=$(command -v node) $APP_DIR/server/index.mjs
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable chilun-ui
systemctl restart chilun-ui

echo "=== [6/7] Configuring Nginx reverse proxy on port 80 ==="
PORT80_OWNER="$(ss -tlnp 2>/dev/null | awk '$4 ~ /:80$/ {print $6}' | head -n 1 || true)"
USE_NGINX=1
if [[ -n "$PORT80_OWNER" && "$PORT80_OWNER" != *"nginx"* ]]; then
  echo "[WARN] Port 80 is occupied by: $PORT80_OWNER"
  echo "Keeping existing port 80 service intact; exposing chilun-ui on 0.0.0.0:3001."
  USE_NGINX=0
  sed -i 's/^HOST=.*/HOST=0.0.0.0/' "$APP_DIR/.env"
  systemctl restart chilun-ui
fi

if [[ "$USE_NGINX" -eq 1 ]]; then
  if ! command -v nginx >/dev/null 2>&1; then
    if command -v apt-get >/dev/null 2>&1; then
      apt-get update -y && apt-get install -y nginx
    elif command -v dnf >/dev/null 2>&1 || command -v yum >/dev/null 2>&1; then
      (dnf install -y nginx || yum install -y nginx)
    fi
  fi

  NGINX_CONF='server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    client_max_body_size 20m;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 5;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}'

  if [[ -d /etc/nginx/sites-available && -d /etc/nginx/sites-enabled ]]; then
    printf '%s\n' "$NGINX_CONF" >/etc/nginx/sites-available/chilun-ui
    rm -f /etc/nginx/sites-enabled/default
    ln -sf /etc/nginx/sites-available/chilun-ui /etc/nginx/sites-enabled/chilun-ui
  else
    printf '%s\n' "$NGINX_CONF" >/etc/nginx/conf.d/chilun-ui.conf
  fi

  nginx -t
  systemctl enable nginx
  systemctl restart nginx

  if command -v ufw >/dev/null 2>&1 && ufw status | grep -qi "active"; then
    ufw allow 80/tcp >/dev/null 2>&1 || true
  fi
fi

echo "=== [7/7] Verifying live service ==="
sleep 2
systemctl is-active --quiet chilun-ui && echo "systemd chilun-ui: ACTIVE"
if [[ "$USE_NGINX" -eq 1 ]]; then
  curl -fsS http://127.0.0.1/api/health && echo ""
  echo ""
  echo "SUCCESS! Site is live at: http://<YOUR_SERVER_IP>"
else
  curl -fsS http://127.0.0.1:3001/api/health && echo ""
  echo ""
  echo "SUCCESS! Site is live at: http://<YOUR_SERVER_IP>:3001"
fi
