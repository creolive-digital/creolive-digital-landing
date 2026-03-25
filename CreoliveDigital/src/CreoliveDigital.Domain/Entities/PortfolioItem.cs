namespace CreoliveDigital.Domain.Entities;

public class PortfolioItem
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ThumbnailUrl { get; set; } = string.Empty;
    public string ProjectUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public PortfolioCategory Category { get; set; } = null!;
    public ICollection<PortfolioImage> Images { get; set; } = [];
}
