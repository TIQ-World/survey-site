#!/bin/bash
set -euo pipefail

# TIQ Survey App — EC2 deployment script
# Run on a fresh Amazon Linux 2023 (ARM/t4g.nano) instance
# Usage: bash deploy.sh

APP_DIR="/home/ec2-user/survey-site"
REPO_URL="${REPO_URL:-https://github.com/TIQ-World/survey-site.git}"
SERVICE_NAME="survey-app"

echo "==> Installing Node.js 20 and git"
sudo yum update -y -q
sudo yum install -y -q nodejs20 git

echo "==> Cloning repo"
if [ -d "$APP_DIR" ]; then
  cd "$APP_DIR" && git pull
else
  git clone "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

echo "==> Building client"
cd "$APP_DIR/client"
npm ci --silent
npm run build

echo "==> Installing server dependencies"
cd "$APP_DIR/server"
npm ci --omit=dev --silent

echo "==> Setting up systemd service"
sudo cp "$APP_DIR/survey-app.service" /etc/systemd/system/${SERVICE_NAME}.service
sudo systemctl daemon-reload
sudo systemctl enable --now ${SERVICE_NAME}

echo ""
echo "==> Deployment complete"
echo "    Service status: sudo systemctl status ${SERVICE_NAME}"
echo "    Logs:           sudo journalctl -u ${SERVICE_NAME} -f"
echo ""
echo "    IMPORTANT: Create .env file at ${APP_DIR}/.env before the service can connect to the DB."
echo "    Then restart: sudo systemctl restart ${SERVICE_NAME}"
