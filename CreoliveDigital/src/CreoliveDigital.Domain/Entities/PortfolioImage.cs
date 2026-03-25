namespace CreoliveDigital.Domain.Entities;

public class PortfolioImage
{
    public int Id { get; set; }
    public int PortfolioItemId { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    public PortfolioItem PortfolioItem { get; set; } = null!;
}
