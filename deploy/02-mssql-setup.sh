#!/usr/bin/env bash
# US-09-02 — MS SQL Server Setup
# Run as root after 01-vps-setup.sh
set -euo pipefail

echo "=== 1. Install MS SQL Server 2022 ==="
curl https://packages.microsoft.com/keys/microsoft.asc | apt-key add -
curl https://packages.microsoft.com/config/ubuntu/22.04/mssql-server-2022.list \
  | tee /etc/apt/sources.list.d/mssql-server-2022.list
apt-get update -y
apt-get install -y mssql-server

echo "=== 2. Configure SQL Server ==="
echo ">>> Set SA password and accept license ..."
MSSQL_SA_PASSWORD="${MSSQL_SA_PASSWORD:-ChangeMe!Strong123}"
MSSQL_PID="${MSSQL_PID:-Developer}"
MSSQL_ACCEPT_EULA=Y \
MSSQL_SA_PASSWORD="$MSSQL_SA_PASSWORD" \
/opt/mssql/bin/mssql-conf setup

echo "=== 3. Start and enable SQL Server ==="
systemctl enable mssql-server
systemctl start mssql-server

echo "=== 4. Install SQL tools ==="
curl https://packages.microsoft.com/config/ubuntu/22.04/prod.list \
  | tee /etc/apt/sources.list.d/msprod.list
apt-get update -y
ACCEPT_EULA=Y apt-get install -y mssql-tools18 unixodbc-dev

echo "=== 5. Create application database ==="
sleep 5  # wait for SQL Server to start
/opt/mssql-tools18/bin/sqlcmd -S localhost -U SA -P "$MSSQL_SA_PASSWORD" -No \
  -Q "CREATE DATABASE CreoliveDigital; GO"

echo "=== 6. Create limited app user ==="
/opt/mssql-tools18/bin/sqlcmd -S localhost -U SA -P "$MSSQL_SA_PASSWORD" -No -Q "
  USE [master];
  CREATE LOGIN [creolive_app] WITH PASSWORD = '${APP_DB_PASSWORD:-AppPass!Strong456}';
  USE [CreoliveDigital];
  CREATE USER [creolive_app] FOR LOGIN [creolive_app];
  ALTER ROLE db_owner ADD MEMBER [creolive_app];
  GO
"

echo "=== 7. Firewall: block SQL port externally ==="
ufw deny 1433/tcp

echo "=== Done: MS SQL Server setup complete ==="
echo "Connection string: Server=localhost;Database=CreoliveDigital;User Id=creolive_app;Password=<password>;Encrypt=False;"
