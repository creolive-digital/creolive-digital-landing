using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Portfolio;
using CreoliveDigital.Domain.Entities;
using CreoliveDigital.Domain.Exceptions;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class PortfolioController(AppDbContext db) : ControllerBase
{
    // ── Public ────────────────────────────────────────────────────────────────

    // GET /api/v1/portfolio
    [HttpGet("portfolio")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic([FromQuery] string? category, CancellationToken ct)
    {
        var query = db.PortfolioItems
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(p => p.Category.Slug == category);

        var items = await query
            .OrderBy(p => p.SortOrder)
            .Select(p => ToDto(p))
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<PortfolioItemDto>>.Ok(items));
    }

    // GET /api/v1/portfolio/categories
    [HttpGet("portfolio/categories")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCategories(CancellationToken ct)
    {
        var cats = await db.PortfolioCategories
            .OrderBy(c => c.Name)
            .Select(c => new PortfolioCategoryDto { Id = c.Id, Name = c.Name, Slug = c.Slug })
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<PortfolioCategoryDto>>.Ok(cats));
    }

    // ── Admin: Categories ─────────────────────────────────────────────────────

    // GET /api/v1/admin/portfolio/categories
    [HttpGet("admin/portfolio/categories")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AdminGetCategories(CancellationToken ct)
    {
        var cats = await db.PortfolioCategories
            .OrderBy(c => c.Name)
            .Select(c => new PortfolioCategoryDto { Id = c.Id, Name = c.Name, Slug = c.Slug })
            .ToListAsync(ct);
        return Ok(ApiResponse<IList<PortfolioCategoryDto>>.Ok(cats));
    }

    // POST /api/v1/admin/portfolio/categories
    [HttpPost("admin/portfolio/categories")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> CreateCategory([FromBody] UpsertCategoryRequest req, CancellationToken ct)
    {
        var slug = GenerateSlug(req.Name);
        var cat = new PortfolioCategory { Name = req.Name, Slug = slug };
        db.PortfolioCategories.Add(cat);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<PortfolioCategoryDto>.Ok(new PortfolioCategoryDto { Id = cat.Id, Name = cat.Name, Slug = cat.Slug }));
    }

    // PUT /api/v1/admin/portfolio/categories/{id}
    [HttpPut("admin/portfolio/categories/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateCategory(int id, [FromBody] UpsertCategoryRequest req, CancellationToken ct)
    {
        var cat = await db.PortfolioCategories.FindAsync([id], ct) ?? throw new NotFoundException($"Category {id} not found.");
        cat.Name = req.Name;
        cat.Slug = GenerateSlug(req.Name);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<PortfolioCategoryDto>.Ok(new PortfolioCategoryDto { Id = cat.Id, Name = cat.Name, Slug = cat.Slug }));
    }

    // DELETE /api/v1/admin/portfolio/categories/{id}
    [HttpDelete("admin/portfolio/categories/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> DeleteCategory(int id, CancellationToken ct)
    {
        var cat = await db.PortfolioCategories.FindAsync([id], ct) ?? throw new NotFoundException($"Category {id} not found.");
        db.PortfolioCategories.Remove(cat);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // ── Admin: Portfolio Items ─────────────────────────────────────────────────

    // GET /api/v1/admin/portfolio
    [HttpGet("admin/portfolio")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AdminGetAll([FromQuery] int? categoryId, CancellationToken ct)
    {
        var query = db.PortfolioItems
            .Include(p => p.Category)
            .Include(p => p.Images)
            .AsQueryable();

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);

        var items = await query
            .OrderBy(p => p.SortOrder)
            .Select(p => ToDto(p))
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<PortfolioItemDto>>.Ok(items));
    }

    // POST /api/v1/admin/portfolio
    [HttpPost("admin/portfolio")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] UpsertPortfolioItemRequest req, CancellationToken ct)
    {
        var maxOrder = await db.PortfolioItems.MaxAsync(p => (int?)p.SortOrder, ct) ?? 0;
        var item = new PortfolioItem
        {
            CategoryId   = req.CategoryId,
            Title        = req.Title,
            Description  = req.Description,
            ThumbnailUrl = req.ThumbnailUrl,
            ProjectUrl   = req.ProjectUrl,
            IsActive     = req.IsActive,
            SortOrder    = req.SortOrder > 0 ? req.SortOrder : maxOrder + 1,
            CreatedAt    = DateTime.UtcNow,
        };
        db.PortfolioItems.Add(item);
        await db.SaveChangesAsync(ct);

        var saved = await db.PortfolioItems.Include(p => p.Category).Include(p => p.Images)
            .FirstAsync(p => p.Id == item.Id, ct);
        return Ok(ApiResponse<PortfolioItemDto>.Ok(ToDto(saved)));
    }

    // PUT /api/v1/admin/portfolio/{id}
    [HttpPut("admin/portfolio/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpsertPortfolioItemRequest req, CancellationToken ct)
    {
        var item = await db.PortfolioItems.Include(p => p.Category).Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id, ct) ?? throw new NotFoundException($"Portfolio item {id} not found.");

        item.CategoryId   = req.CategoryId;
        item.Title        = req.Title;
        item.Description  = req.Description;
        item.ThumbnailUrl = req.ThumbnailUrl;
        item.ProjectUrl   = req.ProjectUrl;
        item.IsActive     = req.IsActive;
        item.SortOrder    = req.SortOrder;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<PortfolioItemDto>.Ok(ToDto(item)));
    }

    // PATCH /api/v1/admin/portfolio/{id}/active
    [HttpPatch("admin/portfolio/{id:int}/active")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateActive(int id, [FromBody] ActiveRequest req, CancellationToken ct)
    {
        var item = await db.PortfolioItems.FindAsync([id], ct) ?? throw new NotFoundException($"Portfolio item {id} not found.");
        item.IsActive = req.IsActive;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // PUT /api/v1/admin/portfolio/reorder
    [HttpPut("admin/portfolio/reorder")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Reorder([FromBody] ReorderPortfolioRequest req, CancellationToken ct)
    {
        var items = await db.PortfolioItems.ToListAsync(ct);
        for (var i = 0; i < req.Ids.Count; i++)
        {
            var item = items.FirstOrDefault(p => p.Id == req.Ids[i]);
            if (item is not null) item.SortOrder = i + 1;
        }
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // DELETE /api/v1/admin/portfolio/{id}
    [HttpDelete("admin/portfolio/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var item = await db.PortfolioItems.Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id, ct) ?? throw new NotFoundException($"Portfolio item {id} not found.");
        db.PortfolioItems.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // ── Admin: Images ─────────────────────────────────────────────────────────

    // POST /api/v1/admin/portfolio/{id}/images
    [HttpPost("admin/portfolio/{id:int}/images")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AddImage(int id, [FromBody] AddImageRequest req, CancellationToken ct)
    {
        var item = await db.PortfolioItems.FindAsync([id], ct) ?? throw new NotFoundException($"Portfolio item {id} not found.");
        var maxOrder = await db.PortfolioImages.Where(i => i.PortfolioItemId == id).MaxAsync(i => (int?)i.SortOrder, ct) ?? 0;
        var img = new PortfolioImage { PortfolioItemId = id, ImageUrl = req.ImageUrl, SortOrder = maxOrder + 1 };
        db.PortfolioImages.Add(img);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<PortfolioImageDto>.Ok(new PortfolioImageDto { Id = img.Id, ImageUrl = img.ImageUrl, SortOrder = img.SortOrder }));
    }

    // PUT /api/v1/admin/portfolio/{id}/images/reorder
    [HttpPut("admin/portfolio/{id:int}/images/reorder")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> ReorderImages(int id, [FromBody] ReorderImagesRequest req, CancellationToken ct)
    {
        var images = await db.PortfolioImages.Where(i => i.PortfolioItemId == id).ToListAsync(ct);
        for (var i = 0; i < req.Ids.Count; i++)
        {
            var img = images.FirstOrDefault(x => x.Id == req.Ids[i]);
            if (img is not null) img.SortOrder = i + 1;
        }
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // DELETE /api/v1/admin/portfolio/{id}/images/{imageId}
    [HttpDelete("admin/portfolio/{id:int}/images/{imageId:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> DeleteImage(int id, int imageId, CancellationToken ct)
    {
        var img = await db.PortfolioImages.FirstOrDefaultAsync(i => i.Id == imageId && i.PortfolioItemId == id, ct)
            ?? throw new NotFoundException($"Image {imageId} not found.");
        db.PortfolioImages.Remove(img);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static PortfolioItemDto ToDto(PortfolioItem p) => new()
    {
        Id           = p.Id,
        CategoryId   = p.CategoryId,
        CategoryName = p.Category?.Name ?? string.Empty,
        Title        = p.Title,
        Description  = p.Description,
        ThumbnailUrl = p.ThumbnailUrl,
        ProjectUrl   = p.ProjectUrl,
        IsActive     = p.IsActive,
        SortOrder    = p.SortOrder,
        Images       = p.Images.OrderBy(i => i.SortOrder)
                         .Select(i => new PortfolioImageDto { Id = i.Id, ImageUrl = i.ImageUrl, SortOrder = i.SortOrder })
                         .ToList(),
    };

    private static string GenerateSlug(string name)
        => System.Text.RegularExpressions.Regex
            .Replace(name.ToLower(), @"[^a-z0-9]+", "-")
            .Trim('-');
}
