using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.SocialMedia;

public class SocialMediaDto
{
    public int    Id        { get; init; }
    public string Platform  { get; init; } = string.Empty;
    public string Url       { get; init; } = string.Empty;
    public string IconClass { get; init; } = string.Empty;
    public bool   IsActive  { get; init; }
    public int    SortOrder { get; init; }
}

public class UpdateSocialMediaItemRequest
{
    public int Id { get; init; }

    [MaxLength(500)]
    public string Url { get; init; } = string.Empty;

    public bool IsActive { get; init; }
}

public class BulkUpdateSocialMediaRequest
{
    [Required]
    public IList<UpdateSocialMediaItemRequest> Items { get; init; } = [];
}
