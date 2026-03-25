using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Testimonials;

public class TestimonialDto
{
    public int    Id         { get; init; }
    public string ClientName { get; init; } = string.Empty;
    public string Company    { get; init; } = string.Empty;
    public string Message    { get; init; } = string.Empty;
    public int    Rating     { get; init; }
    public string ImageUrl   { get; init; } = string.Empty;
    public bool   IsActive   { get; init; }
    public int    SortOrder  { get; init; }
}

public class UpsertTestimonialRequest
{
    [Required, MaxLength(100)]
    public string ClientName { get; init; } = string.Empty;

    [MaxLength(100)]
    public string Company { get; init; } = string.Empty;

    [Required, MaxLength(600)]
    public string Message { get; init; } = string.Empty;

    [Range(1, 5)]
    public int Rating { get; init; } = 5;

    [MaxLength(500)]
    public string ImageUrl { get; init; } = string.Empty;

    public bool IsActive  { get; init; } = true;
    public int  SortOrder { get; init; }
}

public class ReorderTestimonialsRequest
{
    [Required]
    public IList<int> Ids { get; init; } = [];
}

public class TestimonialActiveRequest
{
    public bool IsActive { get; init; }
}
