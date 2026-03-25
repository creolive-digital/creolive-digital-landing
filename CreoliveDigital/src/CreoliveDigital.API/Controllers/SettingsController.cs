using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Settings;
using CreoliveDigital.Domain.Entities;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class SettingsController(AppDbContext db) : ControllerBase
{
    // GET /api/v1/settings  (public — hero/general data needed by public site)
    [HttpGet("settings")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(CancellationToken ct)
    {
        var s = await GetOrCreateAsync(ct);
        return Ok(ApiResponse<SiteSettingsDto>.Ok(ToDto(s)));
    }

    // GET /api/v1/admin/settings
    [HttpGet("admin/settings")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var s = await GetOrCreateAsync(ct);
        return Ok(ApiResponse<SiteSettingsDto>.Ok(ToDto(s)));
    }

    // PATCH /api/v1/admin/settings/general
    [HttpPatch("admin/settings/general")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateGeneral([FromBody] UpdateGeneralSettingsRequest req, CancellationToken ct)
    {
        var s = await GetOrCreateAsync(ct);
        s.SiteTitle    = req.SiteTitle;
        s.Tagline      = req.Tagline;
        s.LogoLightUrl = req.LogoLightUrl;
        s.LogoDarkUrl  = req.LogoDarkUrl;
        s.FaviconUrl   = req.FaviconUrl;
        s.CtaText      = req.CtaText;
        s.UpdatedAt    = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<SiteSettingsDto>.Ok(ToDto(s)));
    }

    // PATCH /api/v1/admin/settings/hero
    [HttpPatch("admin/settings/hero")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateHero([FromBody] UpdateHeroSettingsRequest req, CancellationToken ct)
    {
        var s = await GetOrCreateAsync(ct);
        s.HeroHeadline    = req.HeroHeadline;
        s.HeroSubheadline = req.HeroSubheadline;
        s.HeroBgStyle     = req.HeroBgStyle;
        s.HeroBgImageUrl  = req.HeroBgImageUrl;
        s.UpdatedAt       = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<SiteSettingsDto>.Ok(ToDto(s)));
    }

    // PATCH /api/v1/admin/settings/contact
    [HttpPatch("admin/settings/contact")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateContact([FromBody] UpdateContactSettingsRequest req, CancellationToken ct)
    {
        var s = await GetOrCreateAsync(ct);
        s.ContactEmail = req.ContactEmail;
        s.ContactPhone = req.ContactPhone;
        s.Address      = req.Address;
        s.MapEmbedUrl  = req.MapEmbedUrl;
        s.UpdatedAt    = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<SiteSettingsDto>.Ok(ToDto(s)));
    }

    // PATCH /api/v1/admin/settings/stats
    [HttpPatch("admin/settings/stats")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateStats([FromBody] UpdateStatsSettingsRequest req, CancellationToken ct)
    {
        var s = await GetOrCreateAsync(ct);
        s.ProjectsCount    = req.ProjectsCount;
        s.ClientsCount     = req.ClientsCount;
        s.YearsExperience  = req.YearsExperience;
        s.SatisfactionRate = req.SatisfactionRate;
        s.UpdatedAt        = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<SiteSettingsDto>.Ok(ToDto(s)));
    }

    private async Task<SiteSetting> GetOrCreateAsync(CancellationToken ct)
    {
        var s = await db.SiteSettings.FirstOrDefaultAsync(ct);
        if (s is not null) return s;
        s = new SiteSetting { SiteTitle = "Creolive Digital", CtaText = "Get Started" };
        db.SiteSettings.Add(s);
        await db.SaveChangesAsync(ct);
        return s;
    }

    private static SiteSettingsDto ToDto(SiteSetting s) => new()
    {
        SiteTitle        = s.SiteTitle,
        Tagline          = s.Tagline,
        LogoLightUrl     = s.LogoLightUrl,
        LogoDarkUrl      = s.LogoDarkUrl,
        FaviconUrl       = s.FaviconUrl,
        CtaText          = s.CtaText,
        HeroHeadline     = s.HeroHeadline,
        HeroSubheadline  = s.HeroSubheadline,
        HeroBgStyle      = s.HeroBgStyle,
        HeroBgImageUrl   = s.HeroBgImageUrl,
        ContactEmail     = s.ContactEmail,
        ContactPhone     = s.ContactPhone,
        Address          = s.Address,
        MapEmbedUrl      = s.MapEmbedUrl,
        ProjectsCount    = s.ProjectsCount,
        ClientsCount     = s.ClientsCount,
        YearsExperience  = s.YearsExperience,
        SatisfactionRate = s.SatisfactionRate,
    };
}
