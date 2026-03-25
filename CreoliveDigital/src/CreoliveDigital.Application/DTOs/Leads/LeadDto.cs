using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Leads;

public class LeadDto
{
    public int     Id               { get; init; }
    public string  FullName         { get; init; } = string.Empty;
    public string  Email            { get; init; } = string.Empty;
    public string  Phone            { get; init; } = string.Empty;
    public int?    ServiceId        { get; init; }
    public string  ServiceName      { get; init; } = string.Empty;
    public string  BudgetRange      { get; init; } = string.Empty;
    public string  Message          { get; init; } = string.Empty;
    public string  PreferredContact { get; init; } = string.Empty;
    public bool    IsRead           { get; init; }
    public DateTime SubmittedAt     { get; init; }
}

public class ContactFormRequest
{
    [Required, MinLength(2), MaxLength(100)]
    public string FullName { get; init; } = string.Empty;

    [Required, EmailAddress, MaxLength(200)]
    public string Email { get; init; } = string.Empty;

    [Required, MinLength(7), MaxLength(20)]
    public string Phone { get; init; } = string.Empty;

    public int? ServiceId { get; init; }

    [Required, MaxLength(50)]
    public string BudgetRange { get; init; } = string.Empty;

    [Required, MinLength(10), MaxLength(2000)]
    public string Message { get; init; } = string.Empty;

    [Required, MaxLength(20)]
    public string PreferredContact { get; init; } = string.Empty;

    // Honeypot — bots fill this, humans don't
    public string Website { get; init; } = string.Empty;
}

public class PatchReadRequest
{
    public bool IsRead { get; init; }
}

public class UnreadCountDto
{
    public int UnreadCount { get; init; }
}
