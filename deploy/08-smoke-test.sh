#!/usr/bin/env bash
# US-09-08 — Smoke Test & Go-Live Checklist
# Run against the production URL after deployment
set -euo pipefail

BASE_URL="${BASE_URL:-https://creolive.digital}"
API_URL="${API_URL:-https://creolive.digital/api/v1}"
PASS=0; FAIL=0

check() {
  local name="$1" url="$2" expected_code="${3:-200}"
  local code
  code=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null || echo "000")
  if [ "$code" = "$expected_code" ]; then
    echo "  ✓ PASS [$code] $name"
    PASS=$((PASS+1))
  else
    echo "  ✗ FAIL [$code] $name (expected $expected_code)"
    FAIL=$((FAIL+1))
  fi
}

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  CREOLIVE DIGITAL — Smoke Test"
echo "  Target: $BASE_URL"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "── Public pages ─────────────────────────"
check "Landing page"            "$BASE_URL/"
check "Blog listing page"       "$BASE_URL/blog"
check "robots.txt"              "$BASE_URL/robots.txt"
check "sitemap.xml"             "$BASE_URL/sitemap.xml"

echo ""
echo "── API endpoints ────────────────────────"
check "GET /api/v1/services"    "$API_URL/services"
check "GET /api/v1/testimonials" "$API_URL/testimonials"
check "GET /api/v1/navigation"  "$API_URL/navigation"
check "GET /api/v1/blog"        "$API_URL/blog"
check "GET /api/v1/blog/tags"   "$API_URL/blog/tags"
check "GET /api/v1/settings"    "$API_URL/settings"
check "GET /api/v1/social-media" "$API_URL/social-media"

echo ""
echo "── Auth protection ──────────────────────"
check "Admin routes return 401" "$API_URL/admin/dashboard" "401"
check "Admin leads return 401"  "$API_URL/admin/leads" "401"

echo ""
echo "── HTTPS & performance ──────────────────"
check "HTTP redirects to HTTPS" "http://creolive.digital/" "301"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Results: $PASS passed, $FAIL failed"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ "$FAIL" -gt 0 ]; then
  echo "  SMOKE TEST FAILED — do not proceed with launch"
  exit 1
else
  echo "  ALL CHECKS PASSED — ready for launch"
fi
