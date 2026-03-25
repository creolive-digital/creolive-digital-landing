#!/usr/bin/env bash
# US-09-03 — ASP.NET Core API Deployment
# Run on VPS as creolive user (or root)
set -euo pipefail

DEPLOY_DIR="/var/www/creolive/api"
REPO_DIR="/home/creolive/repo/CreoliveDigital"
APP_PROJECT="src/CreoliveDigital.API"

echo "=== 1. Pull latest code ==="
cd /home/creolive/repo
git pull origin main

echo "=== 2. Publish .NET API ==="
cd "$REPO_DIR"
dotnet publish "$APP_PROJECT" \
  -c Release \
  -o "$DEPLOY_DIR" \
  --no-self-contained \
  -r linux-x64

echo "=== 3. Set permissions ==="
chown -R creolive:www-data "$DEPLOY_DIR"
chmod -R 755 "$DEPLOY_DIR"

echo "=== 4. Install/update systemd service ==="
cat > /etc/systemd/system/creolive-api.service << 'EOF'
[Unit]
Description=CREOLIVE DIGITAL ASP.NET Core API
After=network.target mssql-server.service

[Service]
WorkingDirectory=/var/www/creolive/api
ExecStart=/usr/bin/dotnet /var/www/creolive/api/CreoliveDigital.API.dll
Restart=always
RestartSec=10
KillSignal=SIGINT
SyslogIdentifier=creolive-api
User=creolive
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ASPNETCORE_URLS=http://localhost:5000
EnvironmentFile=/etc/creolive/api.env

[Install]
WantedBy=multi-user.target
EOF

echo "=== 5. Create environment file (edit with real secrets) ==="
mkdir -p /etc/creolive
if [ ! -f /etc/creolive/api.env ]; then
  cat > /etc/creolive/api.env << 'ENVEOF'
ConnectionStrings__DefaultConnection=Server=localhost;Database=CreoliveDigital;User Id=creolive_app;Password=CHANGE_ME;Encrypt=False;
Jwt__Key=CHANGE_ME_MIN_32_CHARS_RANDOM_SECRET
Jwt__Issuer=https://creolive.digital
Jwt__Audience=https://creolive.digital
Smtp__Host=mail.contaboserver.net
Smtp__Port=587
Smtp__Username=noreply@creolive.digital
Smtp__Password=CHANGE_ME
Smtp__From=noreply@creolive.digital
ENVEOF
  chmod 600 /etc/creolive/api.env
  chown creolive:creolive /etc/creolive/api.env
  echo ">>> IMPORTANT: Edit /etc/creolive/api.env with real secrets!"
fi

echo "=== 6. Run database migrations ==="
cd "$REPO_DIR"
dotnet ef database update --project src/CreoliveDigital.Infrastructure \
  --startup-project "$APP_PROJECT" \
  -- --environment Production

echo "=== 7. Reload and restart service ==="
systemctl daemon-reload
systemctl enable creolive-api
systemctl restart creolive-api
systemctl status creolive-api --no-pager

echo "=== Done: API deployed and running on http://localhost:5000 ==="
