using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Navigation;
using CreoliveDigital.Domain.Entities;
using CreoliveDigital.Domain.Exceptions;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class NavigationController(AppDbContext db) : ControllerBase
{
    // ── Public ────────────────────────────────────────────────────────────────

    // GET /api/v1/navigation
    [HttpGet("navigation")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(CancellationToken ct)
    {
        var items = await db.NavItems
            .Where(n => n.IsVisible)
            .OrderBy(n => n.SortOrder)
            .Select(n => new NavItemDto
            {
                Id        = n.Id,
                Label     = n.Label,
                Href      = n.Href,
                SortOrder = n.SortOrder,
                IsVisible = n.IsVisible,
            })
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<NavItemDto>>.Ok(items));
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    // GET /api/v1/admin/navigation
    [HttpGet("admin/navigation")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var items = await db.NavItems
            .OrderBy(n => n.SortOrder)
            .Select(n => new NavItemDto
            {
                Id        = n.Id,
                Label     = n.Label,
                Href      = n.Href,
                SortOrder = n.SortOrder,
                IsVisible = n.IsVisible,
            })
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<NavItemDto>>.Ok(items));
    }

    // POST /api/v1/admin/navigation
    [HttpPost("admin/navigation")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create(
        [FromBody] CreateNavItemRequest req,
        CancellationToken ct)
    {
        var count = await db.NavItems.CountAsync(ct);
        if (count >= 10)
            return UnprocessableEntity(ApiResponse<object>.Fail("Maximum of 10 navigation items allowed."));

        var maxOrder = await db.NavItems.MaxAsync(n => (int?)n.SortOrder, ct) ?? 0;

        var item = new NavItem
        {
            Label     = req.Label,
            Href      = req.Href,
            IsVisible = req.IsVisible,
            SortOrder = maxOrder + 1,
            CreatedAt = DateTime.UtcNow,
        };

        db.NavItems.Add(item);
        await db.SaveChangesAsync(ct);

        var dto = new NavItemDto
        {
            Id = item.Id, Label = item.Label, Href = item.Href,
            SortOrder = item.SortOrder, IsVisible = item.IsVisible,
        };
        return CreatedAtAction(nameof(GetAll), ApiResponse<NavItemDto>.Ok(dto));
    }

    // PUT /api/v1/admin/navigation/{id}
    [HttpPut("admin/navigation/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] UpdateNavItemRequest req,
        CancellationToken ct)
    {
        var item = await db.NavItems.FindAsync([id], ct)
            ?? throw new NotFoundException($"NavItem {id} not found.");

        item.Label     = req.Label;
        item.Href      = req.Href;
        item.IsVisible = req.IsVisible;
        await db.SaveChangesAsync(ct);

        var dto = new NavItemDto
        {
            Id = item.Id, Label = item.Label, Href = item.Href,
            SortOrder = item.SortOrder, IsVisible = item.IsVisible,
        };
        return Ok(ApiResponse<NavItemDto>.Ok(dto));
    }

    // PATCH /api/v1/admin/navigation/{id}/visibility
    [HttpPatch("admin/navigation/{id:int}/visibility")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateVisibility(
        int id,
        [FromBody] VisibilityRequest req,
        CancellationToken ct)
    {
        var item = await db.NavItems.FindAsync([id], ct)
            ?? throw new NotFoundException($"NavItem {id} not found.");

        item.IsVisible = req.IsVisible;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // PUT /api/v1/admin/navigation/reorder
    [HttpPut("admin/navigation/reorder")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Reorder(
        [FromBody] ReorderNavItemsRequest req,
        CancellationToken ct)
    {
        var items = await db.NavItems.ToListAsync(ct);
        for (var i = 0; i < req.Ids.Count; i++)
        {
            var item = items.FirstOrDefault(n => n.Id == req.Ids[i]);
            if (item is not null) item.SortOrder = i + 1;
        }
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // DELETE /api/v1/admin/navigation/{id}
    [HttpDelete("admin/navigation/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var item = await db.NavItems.FindAsync([id], ct)
            ?? throw new NotFoundException($"NavItem {id} not found.");

        db.NavItems.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }
}
