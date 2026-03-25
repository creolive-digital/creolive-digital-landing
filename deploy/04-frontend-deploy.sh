#!/usr/bin/env bash
# US-09-04 — Angular Frontend Build & Deployment
# Run on dev machine or CI/CD, then rsync to VPS
set -euo pipefail

FRONTEND_DIR="creolive-web"
DIST_DIR="$FRONTEND_DIR/dist/creolive-web/browser"
REMOTE_USER="${REMOTE_USER:-creolive}"
REMOTE_HOST="${REMOTE_HOST:-YOUR_VPS_IP}"
REMOTE_PATH="/var/www/creolive/frontend"

echo "=== 1. Install dependencies ==="
cd "$FRONTEND_DIR"
npm ci --prefer-offline

echo "=== 2. Build Angular for production ==="
npx ng build --configuration=production

echo "=== 3. Verify build output ==="
if [ ! -d "../$DIST_DIR" ]; then
  echo "ERROR: Build output not found at $DIST_DIR"
  exit 1
fi

cd ..
echo "=== 4. Upload to VPS ==="
rsync -avz --delete \
  "$DIST_DIR/" \
  "$REMOTE_USER@$REMOTE_HOST:$REMOTE_PATH/"

echo "=== 5. Set permissions on VPS ==="
ssh "$REMOTE_USER@$REMOTE_HOST" "
  chown -R creolive:www-data $REMOTE_PATH
  chmod -R 755 $REMOTE_PATH
"

echo "=== Done: Angular frontend deployed to $REMOTE_HOST:$REMOTE_PATH ==="
