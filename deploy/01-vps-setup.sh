#!/usr/bin/env bash
# US-09-01 — Contabo VPS Server Setup
# Run as root on a fresh Ubuntu 22.04 LTS server
set -euo pipefail

echo "=== 1. System Update ==="
apt-get update -y && apt-get upgrade -y

echo "=== 2. Essential packages ==="
apt-get install -y curl wget git unzip ufw fail2ban htop

echo "=== 3. Firewall ==="
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "=== 4. Fail2Ban (SSH brute-force protection) ==="
systemctl enable fail2ban
systemctl start fail2ban

echo "=== 5. Create app user ==="
if ! id -u creolive &>/dev/null; then
  useradd -m -s /bin/bash creolive
  usermod -aG sudo creolive
fi

echo "=== 6. Install .NET 9 Runtime ==="
wget https://packages.microsoft.com/config/ubuntu/22.04/packages-microsoft-prod.deb -O /tmp/packages-microsoft-prod.deb
dpkg -i /tmp/packages-microsoft-prod.deb
rm /tmp/packages-microsoft-prod.deb
apt-get update -y
apt-get install -y aspnetcore-runtime-9.0

echo "=== 7. Install Nginx ==="
apt-get install -y nginx
systemctl enable nginx

echo "=== 8. Install Node.js 22 (for Angular builds on server if needed) ==="
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs

echo "=== 9. Create app directories ==="
mkdir -p /var/www/creolive/{api,frontend,uploads}
chown -R creolive:www-data /var/www/creolive
chmod -R 755 /var/www/creolive
chmod -R 775 /var/www/creolive/uploads

echo "=== Done: VPS base setup complete ==="
echo "Next: Run 02-mssql-setup.sh to install MS SQL Server"
