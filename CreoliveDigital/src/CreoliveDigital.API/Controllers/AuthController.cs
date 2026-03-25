using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Auth;
using CreoliveDigital.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    private const string CookieName = "RefreshToken";

    // POST /api/v1/auth/login
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("auth-login-policy")]
    public async Task<IActionResult> Login(
        [FromBody] LoginRequest request,
        CancellationToken ct)
    {
        var result = await authService.LoginAsync(request, ct);
        SetRefreshTokenCookie(result.RefreshToken);
        return Ok(ApiResponse<AuthTokensDto>.Ok(new AuthTokensDto
        {
            AccessToken = result.AccessToken,
            ExpiresIn   = result.ExpiresIn,
        }));
    }

    // POST /api/v1/auth/refresh
    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<IActionResult> Refresh(CancellationToken ct)
    {
        if (!Request.Cookies.TryGetValue(CookieName, out var refreshToken)
            || string.IsNullOrWhiteSpace(refreshToken))
        {
            return Unauthorized(ApiResponse<object>.Fail("No refresh token provided."));
        }

        var result = await authService.RefreshAsync(refreshToken, ct);
        SetRefreshTokenCookie(result.RefreshToken);
        return Ok(ApiResponse<AuthTokensDto>.Ok(new AuthTokensDto
        {
            AccessToken = result.AccessToken,
            ExpiresIn   = result.ExpiresIn,
        }));
    }

    // POST /api/v1/auth/logout
    [HttpPost("logout")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        Request.Cookies.TryGetValue(CookieName, out var refreshToken);
        await authService.LogoutAsync(refreshToken ?? string.Empty, ct);
        ExpireRefreshTokenCookie();
        return Ok(ApiResponse<object>.Ok(new { }, "Logged out successfully."));
    }

    // ── Cookie helpers ────────────────────────────────────────────────────────

    private void SetRefreshTokenCookie(string refreshToken)
    {
        Response.Cookies.Append(CookieName, refreshToken, new CookieOptions
        {
            HttpOnly  = true,
            Secure    = true,
            SameSite  = SameSiteMode.Strict,
            MaxAge    = TimeSpan.FromDays(7),
        });
    }

    private void ExpireRefreshTokenCookie()
    {
        Response.Cookies.Append(CookieName, string.Empty, new CookieOptions
        {
            HttpOnly  = true,
            Secure    = true,
            SameSite  = SameSiteMode.Strict,
            Expires   = DateTimeOffset.UtcNow.AddDays(-1),
            MaxAge    = TimeSpan.Zero,
        });
    }
}
