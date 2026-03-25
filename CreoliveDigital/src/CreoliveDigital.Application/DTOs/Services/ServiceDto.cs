using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Services;

public class ServiceDto
{
    public int    Id          { get; init; }
    public string Title       { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public string IconClass   { get; init; } = string.Empty;
    public string ImageUrl    { get; init; } = string.Empty;
    public int    SortOrder   { get; init; }
    public bool   IsActive    { get; init; }
}

public class UpsertServiceRequest
{
    [Required, MaxLength(80)]
    public string Title { get; init; } = string.Empty;

    [MaxLength(500)]
    public string Description { get; init; } = string.Empty;

    [MaxLength(100)]
    public string IconClass { get; init; } = string.Empty;

    [MaxLength(500)]
    public string ImageUrl { get; init; } = string.Empty;

    public int  SortOrder { get; init; }
    public bool IsActive  { get; init; } = true;
}

public class ReorderServicesRequest
{
    [Required, MinLength(1)]
    public IList<int> Ids { get; init; } = [];
}

public class ActiveStatusRequest
{
    public bool IsActive { get; init; }
}
