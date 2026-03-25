using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.SocialMedia;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class SocialMediaController(AppDbContext db) : ControllerBase
{
    // GET /api/v1/social-media
    [HttpGet("social-media")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(CancellationToken ct)
    {
        var items = await db.SocialMedia
            .Where(s => s.IsActive && s.Url != string.Empty)
            .OrderBy(s => s.SortOrder)
            .Select(s => ToDto(s))
            .ToListAsync(ct);
        return Ok(ApiResponse<IList<SocialMediaDto>>.Ok(items));
    }

    // GET /api/v1/admin/social-media
    [HttpGet("admin/social-media")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var items = await db.SocialMedia
            .OrderBy(s => s.SortOrder)
            .Select(s => ToDto(s))
            .ToListAsync(ct);
        return Ok(ApiResponse<IList<SocialMediaDto>>.Ok(items));
    }

    // PUT /api/v1/admin/social-media/bulk
    [HttpPut("admin/social-media/bulk")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> BulkUpdate([FromBody] BulkUpdateSocialMediaRequest req, CancellationToken ct)
    {
        var items = await db.SocialMedia.ToListAsync(ct);
        foreach (var update in req.Items)
        {
            var item = items.FirstOrDefault(s => s.Id == update.Id);
            if (item is null) continue;
            item.Url      = update.Url;
            item.IsActive = update.IsActive;
        }
        await db.SaveChangesAsync(ct);
        var result = items.OrderBy(s => s.SortOrder).Select(ToDto).ToList();
        return Ok(ApiResponse<IList<SocialMediaDto>>.Ok(result));
    }

    private static SocialMediaDto ToDto(Domain.Entities.SocialMedia s) => new()
    {
        Id        = s.Id,
        Platform  = s.Platform,
        Url       = s.Url,
        IconClass = s.IconClass,
        IsActive  = s.IsActive,
        SortOrder = s.SortOrder,
    };
}
