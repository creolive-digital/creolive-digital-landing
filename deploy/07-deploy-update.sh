#!/usr/bin/env bash
# US-09-07 — Deploy Update Script (routine updates after initial setup)
# Run on VPS as creolive user to deploy a new version
set -euo pipefail

REPO_DIR="/home/creolive/repo/CreoliveDigital"
API_PROJECT="src/CreoliveDigital.API"
DEPLOY_API_DIR="/var/www/creolive/api"

echo "=== 1. Pull latest code ==="
cd "$REPO_DIR"
git pull origin main

echo "=== 2. Run database migrations ==="
dotnet ef database update \
  --project src/CreoliveDigital.Infrastructure \
  --startup-project "$API_PROJECT" \
  -- --environment Production

echo "=== 3. Publish .NET API ==="
dotnet publish "$API_PROJECT" \
  -c Release \
  -o "$DEPLOY_API_DIR" \
  --no-self-contained \
  -r linux-x64

echo "=== 4. Restart API service ==="
sudo systemctl restart creolive-api
sleep 3
sudo systemctl status creolive-api --no-pager

echo "=== 5. Verify API health ==="
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/v1/services)
if [ "$HTTP_CODE" != "200" ]; then
  echo "ERROR: API health check failed (HTTP $HTTP_CODE)"
  sudo journalctl -u creolive-api -n 50 --no-pager
  exit 1
fi
echo ">>> API is healthy (HTTP 200)"

echo "=== Done: Deployment complete ==="
echo "If Angular frontend was also updated, run: ./04-frontend-deploy.sh"
