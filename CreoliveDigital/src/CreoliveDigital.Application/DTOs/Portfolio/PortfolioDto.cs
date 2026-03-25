using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Portfolio;

public class PortfolioCategoryDto
{
    public int    Id   { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Slug { get; init; } = string.Empty;
}

public class PortfolioImageDto
{
    public int    Id        { get; init; }
    public string ImageUrl  { get; init; } = string.Empty;
    public int    SortOrder { get; init; }
}

public class PortfolioItemDto
{
    public int                      Id           { get; init; }
    public int                      CategoryId   { get; init; }
    public string                   CategoryName { get; init; } = string.Empty;
    public string                   Title        { get; init; } = string.Empty;
    public string                   Description  { get; init; } = string.Empty;
    public string                   ThumbnailUrl { get; init; } = string.Empty;
    public string                   ProjectUrl   { get; init; } = string.Empty;
    public bool                     IsActive     { get; init; }
    public int                      SortOrder    { get; init; }
    public IReadOnlyList<PortfolioImageDto> Images { get; init; } = [];
}

public class UpsertPortfolioItemRequest
{
    [Required]
    public int CategoryId { get; init; }

    [Required, MaxLength(100)]
    public string Title { get; init; } = string.Empty;

    [MaxLength(2000)]
    public string Description { get; init; } = string.Empty;

    [MaxLength(500)]
    public string ThumbnailUrl { get; init; } = string.Empty;

    [MaxLength(500)]
    public string ProjectUrl { get; init; } = string.Empty;

    public bool IsActive  { get; init; } = true;
    public int  SortOrder { get; init; }
}

public class UpsertCategoryRequest
{
    [Required, MaxLength(100)]
    public string Name { get; init; } = string.Empty;
}

public class ReorderImagesRequest
{
    [Required]
    public IList<int> Ids { get; init; } = [];
}

public class AddImageRequest
{
    [Required, MaxLength(500)]
    public string ImageUrl { get; init; } = string.Empty;
}

public class ReorderPortfolioRequest
{
    [Required]
    public IList<int> Ids { get; init; } = [];
}

public class ActiveRequest
{
    public bool IsActive { get; init; }
}
