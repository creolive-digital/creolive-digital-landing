namespace CreoliveDigital.Application.DTOs.Auth;

/// <summary>
/// Internal result returned by IAuthService — the refresh token is set as an
/// HttpOnly cookie by the controller and never included in the JSON response.
/// </summary>
public class AuthResult
{
    public string AccessToken  { get; init; } = string.Empty;
    public int    ExpiresIn    { get; init; } = 900;
    public string RefreshToken { get; init; } = string.Empty;
}
