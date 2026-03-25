using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using BCrypt.Net;
using CreoliveDigital.Application.DTOs.Auth;
using CreoliveDigital.Application.Interfaces;
using CreoliveDigital.Domain.Exceptions;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;

namespace CreoliveDigital.Infrastructure.Services;

public class AuthService(
    AppDbContext db,
    IConfiguration config,
    ILogger<AuthService> logger) : IAuthService
{
    private const int AccessTokenExpirySeconds = 900; // 15 min
    private const int RefreshTokenExpiryDays   = 7;

    public async Task<AuthResult> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var admin = await db.Admins
            .FirstOrDefaultAsync(a => a.Username == request.Username, ct);

        if (admin is null || !BCrypt.Net.BCrypt.Verify(request.Password, admin.PasswordHash))
        {
            logger.LogWarning("Failed login attempt for username: {Username}", request.Username);
            throw new UnauthorizedException("Invalid username or password.");
        }

        var accessToken  = GenerateAccessToken(admin.Id, admin.Username);
        var refreshToken = GenerateRefreshToken();

        admin.RefreshToken       = refreshToken;
        admin.RefreshTokenExpiry = DateTime.UtcNow.AddDays(RefreshTokenExpiryDays);
        admin.LastLogin          = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return new AuthResult
        {
            AccessToken  = accessToken,
            ExpiresIn    = AccessTokenExpirySeconds,
            RefreshToken = refreshToken,
        };
    }

    public async Task<AuthResult> RefreshAsync(string refreshToken, CancellationToken ct = default)
    {
        var admin = await db.Admins
            .FirstOrDefaultAsync(a => a.RefreshToken == refreshToken, ct);

        if (admin is null
            || admin.RefreshTokenExpiry is null
            || admin.RefreshTokenExpiry <= DateTime.UtcNow)
        {
            throw new UnauthorizedException("Invalid or expired refresh token.");
        }

        var newAccessToken  = GenerateAccessToken(admin.Id, admin.Username);
        var newRefreshToken = GenerateRefreshToken();

        // Rotate: invalidate old, store new
        admin.RefreshToken       = newRefreshToken;
        admin.RefreshTokenExpiry = DateTime.UtcNow.AddDays(RefreshTokenExpiryDays);
        await db.SaveChangesAsync(ct);

        return new AuthResult
        {
            AccessToken  = newAccessToken,
            ExpiresIn    = AccessTokenExpirySeconds,
            RefreshToken = newRefreshToken,
        };
    }

    public async Task LogoutAsync(string refreshToken, CancellationToken ct = default)
    {
        var admin = await db.Admins
            .FirstOrDefaultAsync(a => a.RefreshToken == refreshToken, ct);

        if (admin is null) return; // idempotent — already logged out

        admin.RefreshToken       = null;
        admin.RefreshTokenExpiry = null;
        await db.SaveChangesAsync(ct);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private string GenerateAccessToken(int adminId, string username)
    {
        var key   = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(GetRequiredConfig("Jwt:SecretKey")));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub,        adminId.ToString()),
            new Claim(JwtRegisteredClaimNames.UniqueName, username),
            new Claim(ClaimTypes.Role,                    "admin"),
            new Claim(JwtRegisteredClaimNames.Jti,        Guid.NewGuid().ToString()),
        };

        var token = new JwtSecurityToken(
            issuer:             GetRequiredConfig("Jwt:Issuer"),
            audience:           GetRequiredConfig("Jwt:Audience"),
            claims:             claims,
            notBefore:          DateTime.UtcNow,
            expires:            DateTime.UtcNow.AddSeconds(AccessTokenExpirySeconds),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateRefreshToken()
        => Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

    private string GetRequiredConfig(string key)
        => config[key] ?? throw new InvalidOperationException($"Configuration '{key}' is missing.");
}
