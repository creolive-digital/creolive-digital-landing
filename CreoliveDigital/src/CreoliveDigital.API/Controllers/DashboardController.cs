using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Dashboard;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1/admin")]
[Authorize(Roles = "admin")]
public class DashboardController(AppDbContext db) : ControllerBase
{
    // GET /api/v1/admin/dashboard
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard(CancellationToken ct)
    {
        var totalServices  = await db.Services.CountAsync(ct);
        var totalPortfolio = await db.PortfolioItems.CountAsync(ct);
        var totalBlogPosts = await db.BlogPosts.CountAsync(ct);
        var unreadLeads    = await db.ContactSubmissions.CountAsync(s => !s.IsRead, ct);

        var recentLeads = await db.ContactSubmissions
            .Include(s => s.Service)
            .OrderByDescending(s => s.SubmittedAt)
            .Take(5)
            .Select(s => new RecentLeadDto
            {
                Id          = s.Id,
                FullName    = s.FullName,
                Email       = s.Email,
                Service     = s.Service != null ? s.Service.Title : null,
                IsRead      = s.IsRead,
                SubmittedAt = s.SubmittedAt,
            })
            .ToListAsync(ct);

        var dto = new DashboardDto
        {
            TotalServices  = totalServices,
            TotalPortfolio = totalPortfolio,
            TotalBlogPosts = totalBlogPosts,
            UnreadLeads    = unreadLeads,
            RecentLeads    = recentLeads,
        };

        return Ok(ApiResponse<DashboardDto>.Ok(dto));
    }
}
