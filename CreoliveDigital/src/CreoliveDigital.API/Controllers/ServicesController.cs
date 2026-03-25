using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Services;
using CreoliveDigital.Domain.Entities;
using CreoliveDigital.Domain.Exceptions;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class ServicesController(AppDbContext db) : ControllerBase
{
    // ── Public ────────────────────────────────────────────────────────────────

    // GET /api/v1/services
    [HttpGet("services")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(CancellationToken ct)
    {
        var items = await db.Services
            .Where(s => s.IsActive)
            .OrderBy(s => s.SortOrder)
            .Select(s => new ServiceDto
            {
                Id = s.Id, Title = s.Title, Description = s.Description,
                IconClass = s.IconClass, ImageUrl = s.ImageUrl,
                SortOrder = s.SortOrder, IsActive = s.IsActive,
            })
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<ServiceDto>>.Ok(items));
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    // GET /api/v1/admin/services
    [HttpGet("admin/services")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var items = await db.Services
            .OrderBy(s => s.SortOrder)
            .Select(s => new ServiceDto
            {
                Id = s.Id, Title = s.Title, Description = s.Description,
                IconClass = s.IconClass, ImageUrl = s.ImageUrl,
                SortOrder = s.SortOrder, IsActive = s.IsActive,
            })
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<ServiceDto>>.Ok(items));
    }

    // POST /api/v1/admin/services
    [HttpPost("admin/services")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] UpsertServiceRequest req, CancellationToken ct)
    {
        var maxOrder = await db.Services.MaxAsync(s => (int?)s.SortOrder, ct) ?? 0;
        var item = new Service
        {
            Title       = req.Title,
            Description = req.Description,
            IconClass   = req.IconClass,
            ImageUrl    = req.ImageUrl,
            SortOrder   = req.SortOrder > 0 ? req.SortOrder : maxOrder + 1,
            IsActive    = req.IsActive,
            CreatedAt   = DateTime.UtcNow,
        };
        db.Services.Add(item);
        await db.SaveChangesAsync(ct);

        var dto = ToDto(item);
        return CreatedAtAction(nameof(GetAll), ApiResponse<ServiceDto>.Ok(dto));
    }

    // PUT /api/v1/admin/services/{id}
    [HttpPut("admin/services/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpsertServiceRequest req, CancellationToken ct)
    {
        var item = await db.Services.FindAsync([id], ct) ?? throw new NotFoundException($"Service {id} not found.");
        item.Title       = req.Title;
        item.Description = req.Description;
        item.IconClass   = req.IconClass;
        item.ImageUrl    = req.ImageUrl;
        item.SortOrder   = req.SortOrder;
        item.IsActive    = req.IsActive;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<ServiceDto>.Ok(ToDto(item)));
    }

    // PATCH /api/v1/admin/services/{id}/active
    [HttpPatch("admin/services/{id:int}/active")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateActive(int id, [FromBody] ActiveStatusRequest req, CancellationToken ct)
    {
        var item = await db.Services.FindAsync([id], ct) ?? throw new NotFoundException($"Service {id} not found.");
        item.IsActive = req.IsActive;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // PUT /api/v1/admin/services/reorder
    [HttpPut("admin/services/reorder")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Reorder([FromBody] ReorderServicesRequest req, CancellationToken ct)
    {
        var items = await db.Services.ToListAsync(ct);
        for (var i = 0; i < req.Ids.Count; i++)
        {
            var item = items.FirstOrDefault(s => s.Id == req.Ids[i]);
            if (item is not null) item.SortOrder = i + 1;
        }
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // DELETE /api/v1/admin/services/{id}
    [HttpDelete("admin/services/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var item = await db.Services.FindAsync([id], ct) ?? throw new NotFoundException($"Service {id} not found.");
        db.Services.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    private static ServiceDto ToDto(Service s) => new()
    {
        Id = s.Id, Title = s.Title, Description = s.Description,
        IconClass = s.IconClass, ImageUrl = s.ImageUrl,
        SortOrder = s.SortOrder, IsActive = s.IsActive,
    };
}
