namespace CreoliveDigital.Application.DTOs.Dashboard;

public class DashboardDto
{
    public int TotalServices    { get; init; }
    public int TotalPortfolio   { get; init; }
    public int TotalBlogPosts   { get; init; }
    public int UnreadLeads      { get; init; }
    public IReadOnlyList<RecentLeadDto> RecentLeads { get; init; } = [];
}

public class RecentLeadDto
{
    public int      Id          { get; init; }
    public string   FullName    { get; init; } = string.Empty;
    public string   Email       { get; init; } = string.Empty;
    public string?  Service     { get; init; }
    public bool     IsRead      { get; init; }
    public DateTime SubmittedAt { get; init; }
}
