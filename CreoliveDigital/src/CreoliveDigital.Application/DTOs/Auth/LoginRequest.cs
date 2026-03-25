using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Auth;

public class LoginRequest
{
    [Required]
    [MaxLength(100)]
    public string Username { get; init; } = string.Empty;

    [Required]
    [MaxLength(200)]
    public string Password { get; init; } = string.Empty;
}
