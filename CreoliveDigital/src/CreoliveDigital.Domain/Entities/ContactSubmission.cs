namespace CreoliveDigital.Domain.Entities;

public class ContactSubmission
{
    public int Id { get; set; }
    public int? ServiceId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string BudgetRange { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string PreferredContact { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

    public Service? Service { get; set; }
}
