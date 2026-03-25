#!/usr/bin/env bash
# US-09-06 — SSL Certificate Setup with Let's Encrypt
# Run on VPS after Nginx is configured
set -euo pipefail

DOMAIN="${DOMAIN:-creolive.digital}"
EMAIL="${CERTBOT_EMAIL:-admin@creolive.digital}"

echo "=== 1. Install Certbot ==="
apt-get install -y certbot python3-certbot-nginx

echo "=== 2. Obtain certificate for $DOMAIN ==="
certbot --nginx \
  -d "$DOMAIN" \
  -d "www.$DOMAIN" \
  --non-interactive \
  --agree-tos \
  --email "$EMAIL" \
  --redirect

echo "=== 3. Verify auto-renewal ==="
certbot renew --dry-run

echo "=== 4. Enable auto-renewal cron ==="
# Certbot installs a systemd timer automatically on Ubuntu 22.04
systemctl status certbot.timer --no-pager || true

echo "=== Done: SSL certificate installed for $DOMAIN ==="
echo "Certificate expires in 90 days — auto-renewal is configured."
