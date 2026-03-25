# EPIC-04 — Authentication & Security

**Status:** Ready for Development
**Priority:** P0 — Must Have (Blocks EPIC-05)
**Effort:** S (Small)
**Phase:** 1
**Depends On:** EPIC-01

---

## Goal

Implement a secure, production-grade JWT authentication system for the Admin Panel — covering login, token refresh, logout, and route protection — so that only authorized CREOLIVE DIGITAL staff can access and manage site content.

---

## Why This Matters

The admin panel controls everything visible on the public website. A compromised admin account means defaced content, leaked leads, and reputational damage. Security is non-negotiable and must be built correctly from day one.

---

## User Stories

### US-04-01 — Admin Login
**As an** admin user,
**I want** to log in with my username and password,
**So that** I can securely access the admin panel.

**Acceptance Criteria:**
- [ ] Login page at `/admin/login` — not accessible once logged in (redirects to `/admin/dashboard`)
- [ ] Form fields: Username, Password (show/hide toggle)
- [ ] Angular Reactive Form — required validation on both fields
- [ ] `POST /api/v1/auth/login` called on submit
- [ ] Loading state on login button during request
- [ ] On success:
  - Access token stored in memory (Angular service, NOT localStorage)
  - Refresh token stored in `HttpOnly` cookie (set by server) OR in a secure in-memory store
  - Redirect to `/admin/dashboard`
- [ ] On failure (401): inline error message "Invalid username or password"
- [ ] On failure (5 failed attempts within 5 minutes): show "Too many attempts. Try again in X minutes." (server-enforced rate limit)
- [ ] CREOLIVE DIGITAL logo displayed on login page
- [ ] Login page always renders in dark mode regardless of system preference

---

### US-04-02 — JWT Token Management
**As a** system,
**I want** access tokens to expire after 15 minutes and be silently refreshed,
**So that** admin sessions stay secure without forcing frequent manual logins.

**Acceptance Criteria:**
- [ ] Access token: JWT, 15-minute expiry, signed with secret from environment variable
- [ ] Refresh token: 7-day expiry, stored server-side in `Admin.RefreshToken` column
- [ ] `JwtInterceptor` attaches `Authorization: Bearer {accessToken}` to all `/api/v1/admin/*` requests
- [ ] On 401 response: `JwtInterceptor` automatically calls `POST /api/v1/auth/refresh`
- [ ] On successful refresh: retry the original failed request with new token
- [ ] On refresh failure (expired/invalid refresh token): clear auth state, redirect to `/admin/login` with toast "Session expired. Please log in again."
- [ ] Refresh token rotated on every use (new refresh token issued each time)
- [ ] Old refresh token invalidated after rotation
- [ ] Concurrent refresh requests handled: queue pending requests, execute after single refresh completes

---

### US-04-03 — Admin Logout
**As an** admin user,
**I want** to log out of the admin panel,
**So that** my session is fully terminated and the admin panel cannot be accessed.

**Acceptance Criteria:**
- [ ] Logout button visible in admin panel top bar (user avatar dropdown)
- [ ] On logout: `POST /api/v1/auth/logout` called (invalidates refresh token server-side)
- [ ] Access token cleared from memory
- [ ] Refresh token cleared from storage
- [ ] Redirect to `/admin/login`
- [ ] Browser back button after logout cannot access admin pages (AuthGuard re-evaluates)
- [ ] Confirmation prompt: "Are you sure you want to log out?" before proceeding

---

### US-04-04 — Route Protection (AuthGuard)
**As a** system,
**I want** all `/admin/*` routes protected by an AuthGuard,
**So that** unauthenticated users are always redirected to the login page.

**Acceptance Criteria:**
- [ ] `AuthGuard` implements `CanActivate`
- [ ] Checks `AuthService.isAuthenticated()` signal
- [ ] If not authenticated: redirects to `/admin/login` with return URL stored in query param (`?returnUrl=/admin/portfolio`)
- [ ] After successful login: redirects to `returnUrl` if present
- [ ] `AuthGuard` applied to all `/admin` child routes via route config
- [ ] `/admin/login` has `NoAuthGuard` — redirects to `/admin/dashboard` if already logged in

---

### US-04-05 — Backend Auth Endpoints
**As a** backend developer,
**I want** the authentication endpoints implemented with proper security controls,
**So that** the login system is hardened against common attacks.

**Acceptance Criteria:**
- [ ] `POST /api/v1/auth/login` — validates credentials, issues JWT + refresh token
  - Passwords stored as BCrypt hash (work factor 12) — never plain text
  - Returns: `{ accessToken, expiresIn: 900 }`
  - Sets `RefreshToken` cookie: `HttpOnly`, `Secure`, `SameSite=Strict`, 7-day max-age
- [ ] `POST /api/v1/auth/refresh` — validates refresh token, issues new access token + rotated refresh token
  - Validates token exists in DB and is not expired
  - Rotates refresh token (new value saved to DB, old invalidated)
- [ ] `POST /api/v1/auth/logout` — clears refresh token from DB, clears cookie
- [ ] Rate limiting on `/auth/login`: max 5 requests per 5 minutes per IP (returns 429)
- [ ] Failed login attempts logged (IP, timestamp, username attempted) — not exposed to client
- [ ] JWT claims include: `sub` (admin ID), `username`, `role: admin`, `iat`, `exp`
- [ ] All admin endpoints decorated with `[Authorize(Roles = "admin")]`

---

### US-04-06 — Security Headers & API Hardening
**As a** system,
**I want** HTTP security headers and API protections configured,
**So that** the application is protected against common web vulnerabilities.

**Acceptance Criteria:**
- [ ] HTTPS redirect middleware enabled in production (HTTP → HTTPS 301)
- [ ] HSTS header: `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- [ ] `X-Content-Type-Options: nosniff`
- [ ] `X-Frame-Options: DENY`
- [ ] `Referrer-Policy: strict-origin-when-cross-origin`
- [ ] `Content-Security-Policy` header configured (allow self, Google Fonts, no inline scripts)
- [ ] CORS policy: production allows only `https://creolive.digital` (configurable via appsettings)
- [ ] Swagger UI disabled in Production environment
- [ ] All API input DTOs validated with FluentValidation — no raw user input reaches the database
- [ ] File upload endpoint: extension whitelist enforced server-side (jpg, png, webp, gif only)

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/login` | None | Authenticate admin, issue tokens |
| POST | `/api/v1/auth/refresh` | Cookie | Refresh access token |
| POST | `/api/v1/auth/logout` | Bearer | Invalidate refresh token |

---

## Dependencies

| Dependency | Type |
|------------|------|
| EPIC-01 complete | Prerequisite |
| MS SQL Admin table with seed admin account | Database |
| `BCrypt.Net-Next` NuGet package | Package |
| `Microsoft.AspNetCore.Authentication.JwtBearer` | Package |

---

## Definition of Done

- [ ] Login works with correct credentials
- [ ] Login fails with wrong credentials (correct error shown)
- [ ] 5 failed login attempts triggers rate limit (429 response)
- [ ] Token refreshes silently when access token expires
- [ ] Session expires and redirects to login after refresh token expiry
- [ ] All `/admin/*` routes redirect to login when unauthenticated
- [ ] After login, returnUrl redirect works correctly
- [ ] Logout clears all tokens and prevents back-navigation
- [ ] All security headers present in response (verified with curl or browser DevTools)
- [ ] Penetration test checklist: SQL injection, XSS, CSRF, brute force — all mitigated
- [ ] Code reviewed and merged to `develop`
