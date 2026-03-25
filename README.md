# Creolive Digital — Company Website

> **Where Imagination Becomes Real**
>
> Full-stack Angular 21 + ASP.NET Core 9 company landing page with admin CMS.

---

## Project Overview

| Layer | Technology | Location |
|-------|-----------|----------|
| Frontend | Angular 21 (Standalone, Signals) | `creolive-web/` |
| Backend | ASP.NET Core 9 Web API (Clean Architecture) | `CreoliveDigital/` |
| Database | MS SQL Server 2022 | Managed by EF Core migrations |
| Reverse Proxy | Nginx | Production only |

---

## Prerequisites

| Tool | Minimum Version |
|------|----------------|
| Node.js | 22 LTS |
| Angular CLI | 21.x (`npm i -g @angular/cli@21`) |
| .NET SDK | 9.0+ |
| MS SQL Server | 2022 (local) or Express |
| dotnet-ef | Latest (`dotnet tool install -g dotnet-ef`) |

---

## Local Setup — Backend

```bash
# 1. Navigate to the API project
cd CreoliveDigital

# 2. Create appsettings.Development.json (see Environment Variables section)
# This file is gitignored — create it manually from the template below.

# 3. Apply database migrations
dotnet ef database update \
  --project src/CreoliveDigital.Infrastructure \
  --startup-project src/CreoliveDigital.API

# 4. Run the API
cd src/CreoliveDigital.API
dotnet run
# API available at: http://localhost:5000
# Swagger UI at:   http://localhost:5000/swagger
```

---

## Local Setup — Frontend

```bash
# 1. Navigate to the Angular project
cd creolive-web

# 2. Install dependencies
npm install

# 3. Start the dev server
ng serve
# App available at: http://localhost:4200
```

---

## Environment Variables

Create `CreoliveDigital/src/CreoliveDigital.API/appsettings.Development.json` with:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "<your-sql-server-connection-string>"
  },
  "Jwt": {
    "SecretKey": "<min-32-char-secret-key>"
  },
  "Smtp": {
    "Host": "<smtp-host>",
    "Port": 587,
    "Username": "<smtp-username>",
    "Password": "<smtp-password>"
  },
  "Cors": {
    "AllowedOrigins": ["http://localhost:4200"]
  }
}
```

| Variable | Description |
|----------|-------------|
| `ConnectionStrings:DefaultConnection` | MS SQL Server connection string |
| `Jwt:SecretKey` | HS256 signing key — min 32 characters |
| `Smtp:Host` | SMTP server hostname |
| `Smtp:Port` | SMTP port (587 for TLS) |
| `Smtp:Username` | SMTP authentication username |
| `Smtp:Password` | SMTP authentication password |

---

## Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code only — protected |
| `develop` | Integration branch — PRs merge here first |
| `feature/EPIC-XX-description` | Feature development branches |

---

## Commit Convention

```
[EPIC-XX] type: short description

Types: feat / fix / chore / docs
```

**Examples:**
```
[EPIC-01] feat: scaffold Angular project with standalone architecture
[EPIC-03] feat: implement hero section component
[EPIC-04] fix: correct JWT refresh token rotation logic
```

---

## Default Admin Credentials (Development)

> Change these immediately in production.

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `Admin@123!` |
| Email | `admin@creolive.digital` |

---

## Health Check

```bash
curl http://localhost:5000/health
# → 200 OK {"status":"Healthy"}
```

---

*Built with Angular 21 · ASP.NET Core 9 · MS SQL Server 2022*
