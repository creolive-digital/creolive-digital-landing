namespace CreoliveDigital.Domain.Entities;

public class SiteSetting
{
    public int    Id              { get; set; }

    // General
    public string SiteTitle       { get; set; } = string.Empty;
    public string Tagline         { get; set; } = string.Empty;
    public string LogoLightUrl    { get; set; } = string.Empty;
    public string LogoDarkUrl     { get; set; } = string.Empty;
    public string FaviconUrl      { get; set; } = string.Empty;
    public string CtaText         { get; set; } = string.Empty;

    // Hero
    public string HeroHeadline    { get; set; } = string.Empty;
    public string HeroSubheadline { get; set; } = string.Empty;
    public string HeroBgStyle     { get; set; } = "gradient"; // gradient | image
    public string HeroBgImageUrl  { get; set; } = string.Empty;

    // Contact
    public string ContactEmail    { get; set; } = string.Empty;
    public string ContactPhone    { get; set; } = string.Empty;
    public string Address         { get; set; } = string.Empty;
    public string MapEmbedUrl     { get; set; } = string.Empty;

    // Stats
    public int    ProjectsCount   { get; set; }
    public int    ClientsCount    { get; set; }
    public int    YearsExperience { get; set; }
    public int    SatisfactionRate{ get; set; } = 100;

    public DateTime UpdatedAt     { get; set; } = DateTime.UtcNow;

    // Legacy — kept for backwards compat; maps to LogoLightUrl
    public string LogoUrl         { get; set; } = string.Empty;
}
