using System.Globalization;
using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Leads;
using CreoliveDigital.Domain.Entities;
using CreoliveDigital.Domain.Exceptions;
using CreoliveDigital.Infrastructure.Persistence;
using CsvHelper;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using MimeKit;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class LeadsController(AppDbContext db, IConfiguration config, ILogger<LeadsController> logger)
    : ControllerBase
{
    private static readonly HashSet<string> AllowedBudgets = [
        "under-1k", "1k-5k", "5k-10k", "10k-25k", "25k-plus", "discuss"
    ];
    private static readonly HashSet<string> AllowedContacts = [
        "Email", "Phone", "WhatsApp"
    ];

    // POST /api/v1/contact
    [HttpPost("contact")]
    [AllowAnonymous]
    [EnableRateLimiting("contact-form-policy")]
    public async Task<IActionResult> Submit([FromBody] ContactFormRequest req, CancellationToken ct)
    {
        // Honeypot — silently discard bot submissions
        if (!string.IsNullOrEmpty(req.Website))
            return StatusCode(201, ApiResponse<object>.Ok(new { message = "Thank you! We'll be in touch within 24 hours." }));

        if (!AllowedBudgets.Contains(req.BudgetRange))
            return UnprocessableEntity(ApiResponse<object>.Fail("Invalid budget range."));

        if (!AllowedContacts.Contains(req.PreferredContact))
            return UnprocessableEntity(ApiResponse<object>.Fail("Invalid preferred contact method."));

        if (req.ServiceId.HasValue && !await db.Services.AnyAsync(s => s.Id == req.ServiceId.Value, ct))
            return UnprocessableEntity(ApiResponse<object>.Fail("Selected service does not exist."));

        var submission = new ContactSubmission
        {
            FullName         = req.FullName,
            Email            = req.Email,
            Phone            = req.Phone,
            ServiceId        = req.ServiceId,
            BudgetRange      = req.BudgetRange,
            Message          = req.Message,
            PreferredContact = req.PreferredContact,
            IsRead           = false,
            SubmittedAt      = DateTime.UtcNow,
        };

        db.ContactSubmissions.Add(submission);
        await db.SaveChangesAsync(ct);

        // Fire-and-forget email notification
        _ = Task.Run(() => SendAdminEmailAsync(submission), CancellationToken.None);

        return StatusCode(201, ApiResponse<object>.Ok(new { message = "Thank you! We'll be in touch within 24 hours." }));
    }

    // GET /api/v1/admin/leads
    [HttpGet("admin/leads")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAll(
        [FromQuery] string status    = "",
        [FromQuery] int?   serviceId = null,
        [FromQuery] string sortBy    = "submittedAt",
        [FromQuery] int    page      = 1,
        [FromQuery] int    pageSize  = 10,
        CancellationToken  ct        = default)
    {
        var query = db.ContactSubmissions
            .Include(s => s.Service)
            .AsQueryable();

        if (status == "unread") query = query.Where(s => !s.IsRead);
        else if (status == "read") query = query.Where(s => s.IsRead);

        if (serviceId.HasValue) query = query.Where(s => s.ServiceId == serviceId);

        query = sortBy switch
        {
            "name"       => query.OrderBy(s => s.FullName),
            "budget"     => query.OrderBy(s => s.BudgetRange),
            _            => query.OrderByDescending(s => s.SubmittedAt),
        };

        var total = await query.CountAsync(ct);
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        return Ok(ApiResponse<IList<LeadDto>>.Paginated(
            items.Select(ToDto).ToList(), page, pageSize, total));
    }

    // GET /api/v1/admin/leads/{id}
    [HttpGet("admin/leads/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var s = await db.ContactSubmissions
            .Include(x => x.Service)
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new NotFoundException($"Lead {id} not found.");
        return Ok(ApiResponse<LeadDto>.Ok(ToDto(s)));
    }

    // PATCH /api/v1/admin/leads/{id}/read
    [HttpPatch("admin/leads/{id:int}/read")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> MarkRead(int id, [FromBody] PatchReadRequest req, CancellationToken ct)
    {
        var s = await db.ContactSubmissions.FindAsync([id], ct)
            ?? throw new NotFoundException($"Lead {id} not found.");
        s.IsRead = req.IsRead;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // DELETE /api/v1/admin/leads/{id}
    [HttpDelete("admin/leads/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var s = await db.ContactSubmissions.FindAsync([id], ct)
            ?? throw new NotFoundException($"Lead {id} not found.");
        db.ContactSubmissions.Remove(s);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // GET /api/v1/admin/leads/export
    [HttpGet("admin/leads/export")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Export(
        [FromQuery] string status    = "",
        [FromQuery] int?   serviceId = null,
        CancellationToken  ct        = default)
    {
        var query = db.ContactSubmissions.Include(s => s.Service).AsQueryable();
        if (status == "unread") query = query.Where(s => !s.IsRead);
        else if (status == "read") query = query.Where(s => s.IsRead);
        if (serviceId.HasValue) query = query.Where(s => s.ServiceId == serviceId);

        var items = await query.OrderByDescending(s => s.SubmittedAt).ToListAsync(ct);

        var stream = new MemoryStream();
        await using var writer = new StreamWriter(stream, leaveOpen: true);
        await using var csv    = new CsvWriter(writer, CultureInfo.InvariantCulture);
        await csv.WriteRecordsAsync(items.Select(s => new
        {
            s.Id, s.FullName, s.Email, s.Phone,
            Service = s.Service?.Title ?? "",
            s.BudgetRange, s.Message, s.PreferredContact, s.IsRead, s.SubmittedAt,
        }), ct);
        await writer.FlushAsync(ct);
        stream.Position = 0;

        var date = DateTime.UtcNow.ToString("yyyy-MM-dd");
        return File(stream, "text/csv", $"leads-export-{date}.csv");
    }

    // GET /api/v1/admin/dashboard/unread-count
    [HttpGet("admin/dashboard/unread-count")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetUnreadCount(CancellationToken ct)
    {
        var count = await db.ContactSubmissions.CountAsync(s => !s.IsRead, ct);
        return Ok(ApiResponse<UnreadCountDto>.Ok(new UnreadCountDto { UnreadCount = count }));
    }

    // ── Email notification ────────────────────────────────────────────────────

    private async Task SendAdminEmailAsync(ContactSubmission s)
    {
        try
        {
            var smtp   = config.GetSection("Smtp");
            var host   = smtp["Host"];
            var port   = int.TryParse(smtp["Port"], out var p) ? p : 587;
            var user   = smtp["Username"];
            var pass   = smtp["Password"];
            var from   = smtp["From"] ?? user;
            var toAddr = (await db.SiteSettings.FirstOrDefaultAsync())?.ContactEmail ?? from;

            if (string.IsNullOrEmpty(host) || string.IsNullOrEmpty(user)) return;

            var msg = new MimeMessage();
            msg.From.Add(MailboxAddress.Parse(from));
            msg.To.Add(MailboxAddress.Parse(toAddr));
            msg.Subject = $"New Lead: {s.FullName}";
            msg.Body    = new TextPart("html") { Text = BuildEmailBody(s) };

            using var client = new SmtpClient();
            await client.ConnectAsync(host, port, SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(user, pass);
            await client.SendAsync(msg);
            await client.DisconnectAsync(true);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send admin email notification for lead {Id}", s.Id);
        }
    }

    private static string BuildEmailBody(ContactSubmission s) => $"""
        <html><body style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1e293b;">
        <div style="background:#003c52;padding:1.5rem 2rem;border-radius:8px 8px 0 0;">
          <h1 style="color:#fff;margin:0;font-size:1.25rem;">CREOLIVE DIGITAL</h1>
        </div>
        <div style="background:#fff;border:1px solid #e5e7eb;border-top:none;padding:2rem;border-radius:0 0 8px 8px;">
          <h2 style="margin-top:0;">New Project Enquiry</h2>
          <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
            <tr><td style="padding:.5rem 0;font-weight:700;width:160px;">Name</td><td>{s.FullName}</td></tr>
            <tr><td style="padding:.5rem 0;font-weight:700;">Email</td><td><a href="mailto:{s.Email}">{s.Email}</a></td></tr>
            <tr><td style="padding:.5rem 0;font-weight:700;">Phone</td><td>{s.Phone}</td></tr>
            <tr><td style="padding:.5rem 0;font-weight:700;">Budget</td><td>{s.BudgetRange}</td></tr>
            <tr><td style="padding:.5rem 0;font-weight:700;">Preferred Contact</td><td>{s.PreferredContact}</td></tr>
            <tr><td style="padding:.5rem 0;font-weight:700;vertical-align:top;">Message</td><td style="white-space:pre-wrap;">{s.Message}</td></tr>
          </table>
          <div style="margin-top:1.5rem;">
            <a href="/admin/leads/{s.Id}" style="background:#003c52;color:#fff;padding:.625rem 1.25rem;border-radius:6px;text-decoration:none;font-weight:700;">View in Admin Panel</a>
          </div>
          <p style="margin-top:2rem;font-size:.75rem;color:#9ca3af;">Sent automatically by CREOLIVE DIGITAL website</p>
        </div>
        </body></html>
        """;

    private static LeadDto ToDto(ContactSubmission s) => new()
    {
        Id               = s.Id,
        FullName         = s.FullName,
        Email            = s.Email,
        Phone            = s.Phone,
        ServiceId        = s.ServiceId,
        ServiceName      = s.Service?.Title ?? "",
        BudgetRange      = s.BudgetRange,
        Message          = s.Message,
        PreferredContact = s.PreferredContact,
        IsRead           = s.IsRead,
        SubmittedAt      = s.SubmittedAt,
    };
}
