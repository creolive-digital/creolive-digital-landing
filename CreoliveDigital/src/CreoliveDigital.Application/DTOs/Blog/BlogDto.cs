using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Blog;

public class BlogPostSummaryDto
{
    public int      Id           { get; init; }
    public string   Title        { get; init; } = string.Empty;
    public string   Slug         { get; init; } = string.Empty;
    public string   Excerpt      { get; init; } = string.Empty;
    public string   ThumbnailUrl { get; init; } = string.Empty;
    public bool     IsPublished  { get; init; }
    public DateTime? PublishedAt { get; init; }
    public DateTime CreatedAt    { get; init; }
    public int      ReadTimeMin  { get; init; }
    public IList<string> Tags    { get; init; } = [];
}

public class BlogPostDetailDto : BlogPostSummaryDto
{
    public string Content { get; init; } = string.Empty;
    public IList<BlogPostSummaryDto> RelatedPosts { get; init; } = [];
}

public class BlogTagDto
{
    public int    Id        { get; init; }
    public string Name      { get; init; } = string.Empty;
    public string Slug      { get; init; } = string.Empty;
    public int    PostCount { get; init; }
}

public class UpsertBlogPostRequest
{
    [Required, MaxLength(200)]
    public string Title        { get; init; } = string.Empty;

    [MaxLength(200)]
    public string Slug         { get; init; } = string.Empty;

    [MaxLength(400)]
    public string Excerpt      { get; init; } = string.Empty;

    [Required]
    public string Content      { get; init; } = string.Empty;

    [MaxLength(500)]
    public string ThumbnailUrl { get; init; } = string.Empty;

    public bool          IsPublished { get; init; }
    public IList<string> Tags        { get; init; } = [];
}

public class PatchPublishRequest
{
    public bool IsPublished { get; init; }
}
