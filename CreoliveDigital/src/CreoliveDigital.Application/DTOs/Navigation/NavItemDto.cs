using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Navigation;

public class NavItemDto
{
    public int    Id        { get; init; }
    public string Label     { get; init; } = string.Empty;
    public string Href      { get; init; } = string.Empty;
    public int    SortOrder { get; init; }
    public bool   IsVisible { get; init; }
}

public class CreateNavItemRequest
{
    [Required, MaxLength(100)]
    public string Label { get; init; } = string.Empty;

    [Required, MaxLength(500)]
    public string Href { get; init; } = string.Empty;

    public bool IsVisible { get; init; } = true;
}

public class UpdateNavItemRequest
{
    [Required, MaxLength(100)]
    public string Label { get; init; } = string.Empty;

    [Required, MaxLength(500)]
    public string Href { get; init; } = string.Empty;

    public bool IsVisible { get; init; }
}

public class ReorderNavItemsRequest
{
    /// <summary>Ordered list of nav item IDs representing the new sort order.</summary>
    [Required, MinLength(1)]
    public IList<int> Ids { get; init; } = [];
}

public class VisibilityRequest
{
    public bool IsVisible { get; init; }
}
