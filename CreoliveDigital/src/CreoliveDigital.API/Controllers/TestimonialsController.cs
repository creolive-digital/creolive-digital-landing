using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Testimonials;
using CreoliveDigital.Domain.Entities;
using CreoliveDigital.Domain.Exceptions;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class TestimonialsController(AppDbContext db) : ControllerBase
{
    // GET /api/v1/testimonials
    [HttpGet("testimonials")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(CancellationToken ct)
    {
        var items = await db.Testimonials
            .Where(t => t.IsActive)
            .OrderBy(t => t.SortOrder)
            .Select(t => ToDto(t))
            .ToListAsync(ct);
        return Ok(ApiResponse<IList<TestimonialDto>>.Ok(items));
    }

    // GET /api/v1/admin/testimonials
    [HttpGet("admin/testimonials")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var items = await db.Testimonials
            .OrderBy(t => t.SortOrder)
            .Select(t => ToDto(t))
            .ToListAsync(ct);
        return Ok(ApiResponse<IList<TestimonialDto>>.Ok(items));
    }

    // POST /api/v1/admin/testimonials
    [HttpPost("admin/testimonials")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] UpsertTestimonialRequest req, CancellationToken ct)
    {
        var maxOrder = await db.Testimonials.MaxAsync(t => (int?)t.SortOrder, ct) ?? 0;
        var item = new Testimonial
        {
            ClientName = req.ClientName,
            Company    = req.Company,
            Message    = req.Message,
            Rating     = req.Rating,
            ImageUrl   = req.ImageUrl,
            IsActive   = req.IsActive,
            SortOrder  = req.SortOrder > 0 ? req.SortOrder : maxOrder + 1,
            CreatedAt  = DateTime.UtcNow,
        };
        db.Testimonials.Add(item);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<TestimonialDto>.Ok(ToDto(item)));
    }

    // PUT /api/v1/admin/testimonials/{id}
    [HttpPut("admin/testimonials/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpsertTestimonialRequest req, CancellationToken ct)
    {
        var item = await db.Testimonials.FindAsync([id], ct) ?? throw new NotFoundException($"Testimonial {id} not found.");
        item.ClientName = req.ClientName;
        item.Company    = req.Company;
        item.Message    = req.Message;
        item.Rating     = req.Rating;
        item.ImageUrl   = req.ImageUrl;
        item.IsActive   = req.IsActive;
        item.SortOrder  = req.SortOrder;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<TestimonialDto>.Ok(ToDto(item)));
    }

    // PATCH /api/v1/admin/testimonials/{id}/active
    [HttpPatch("admin/testimonials/{id:int}/active")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateActive(int id, [FromBody] TestimonialActiveRequest req, CancellationToken ct)
    {
        var item = await db.Testimonials.FindAsync([id], ct) ?? throw new NotFoundException($"Testimonial {id} not found.");
        item.IsActive = req.IsActive;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // PUT /api/v1/admin/testimonials/reorder
    [HttpPut("admin/testimonials/reorder")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Reorder([FromBody] ReorderTestimonialsRequest req, CancellationToken ct)
    {
        var items = await db.Testimonials.ToListAsync(ct);
        for (var i = 0; i < req.Ids.Count; i++)
        {
            var item = items.FirstOrDefault(t => t.Id == req.Ids[i]);
            if (item is not null) item.SortOrder = i + 1;
        }
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // DELETE /api/v1/admin/testimonials/{id}
    [HttpDelete("admin/testimonials/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var item = await db.Testimonials.FindAsync([id], ct) ?? throw new NotFoundException($"Testimonial {id} not found.");
        db.Testimonials.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    private static TestimonialDto ToDto(Testimonial t) => new()
    {
        Id = t.Id, ClientName = t.ClientName, Company = t.Company,
        Message = t.Message, Rating = t.Rating, ImageUrl = t.ImageUrl,
        IsActive = t.IsActive, SortOrder = t.SortOrder,
    };
}
