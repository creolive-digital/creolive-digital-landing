namespace CreoliveDigital.Domain.Entities;

public class PortfolioCategory
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;

    public ICollection<PortfolioItem> PortfolioItems { get; set; } = [];
}
