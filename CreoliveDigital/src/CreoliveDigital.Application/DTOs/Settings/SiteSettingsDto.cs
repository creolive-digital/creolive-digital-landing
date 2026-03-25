using System.ComponentModel.DataAnnotations;

namespace CreoliveDigital.Application.DTOs.Settings;

public class SiteSettingsDto
{
    // General
    public string SiteTitle        { get; init; } = string.Empty;
    public string Tagline          { get; init; } = string.Empty;
    public string LogoLightUrl     { get; init; } = string.Empty;
    public string LogoDarkUrl      { get; init; } = string.Empty;
    public string FaviconUrl       { get; init; } = string.Empty;
    public string CtaText          { get; init; } = string.Empty;

    // Hero
    public string HeroHeadline     { get; init; } = string.Empty;
    public string HeroSubheadline  { get; init; } = string.Empty;
    public string HeroBgStyle      { get; init; } = "gradient";
    public string HeroBgImageUrl   { get; init; } = string.Empty;

    // Contact
    public string ContactEmail     { get; init; } = string.Empty;
    public string ContactPhone     { get; init; } = string.Empty;
    public string Address          { get; init; } = string.Empty;
    public string MapEmbedUrl      { get; init; } = string.Empty;

    // Stats
    public int ProjectsCount       { get; init; }
    public int ClientsCount        { get; init; }
    public int YearsExperience     { get; init; }
    public int SatisfactionRate    { get; init; }
}

public class UpdateGeneralSettingsRequest
{
    [MaxLength(100)] public string SiteTitle    { get; init; } = string.Empty;
    [MaxLength(200)] public string Tagline      { get; init; } = string.Empty;
    [MaxLength(500)] public string LogoLightUrl { get; init; } = string.Empty;
    [MaxLength(500)] public string LogoDarkUrl  { get; init; } = string.Empty;
    [MaxLength(500)] public string FaviconUrl   { get; init; } = string.Empty;
    [MaxLength(80)]  public string CtaText      { get; init; } = string.Empty;
}

public class UpdateHeroSettingsRequest
{
    [MaxLength(200)] public string HeroHeadline    { get; init; } = string.Empty;
    [MaxLength(400)] public string HeroSubheadline { get; init; } = string.Empty;
    [MaxLength(20)]  public string HeroBgStyle     { get; init; } = "gradient";
    [MaxLength(500)] public string HeroBgImageUrl  { get; init; } = string.Empty;
}

public class UpdateContactSettingsRequest
{
    [MaxLength(200)] public string ContactEmail { get; init; } = string.Empty;
    [MaxLength(50)]  public string ContactPhone { get; init; } = string.Empty;
    [MaxLength(300)] public string Address      { get; init; } = string.Empty;
    [MaxLength(1000)]public string MapEmbedUrl  { get; init; } = string.Empty;
}

public class UpdateStatsSettingsRequest
{
    [Range(0, 9999)] public int ProjectsCount    { get; init; }
    [Range(0, 9999)] public int ClientsCount     { get; init; }
    [Range(0, 100)]  public int YearsExperience  { get; init; }
    [Range(0, 100)]  public int SatisfactionRate { get; init; }
}
