namespace CreoliveDigital.Application.DTOs.Auth;

public class AuthTokensDto
{
    public string AccessToken { get; init; } = string.Empty;
    public int ExpiresIn { get; init; } = 900; // seconds
}
