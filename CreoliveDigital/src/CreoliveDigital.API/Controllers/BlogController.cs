using System.Text.RegularExpressions;
using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Blog;
using CreoliveDigital.Domain.Entities;
using CreoliveDigital.Domain.Exceptions;
using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1")]
public class BlogController(AppDbContext db, IWebHostEnvironment env) : ControllerBase
{
    // GET /api/v1/blog/tags
    [HttpGet("blog/tags")]
    [AllowAnonymous]
    public async Task<IActionResult> GetTags(CancellationToken ct)
    {
        var tags = await db.BlogTags
            .Select(t => new BlogTagDto
            {
                Id        = t.Id,
                Name      = t.Name,
                Slug      = t.Slug,
                PostCount = t.BlogPostTags.Count(bpt => bpt.BlogPost.IsPublished),
            })
            .OrderByDescending(t => t.PostCount)
            .ToListAsync(ct);
        return Ok(ApiResponse<IList<BlogTagDto>>.Ok(tags));
    }

    // GET /api/v1/blog
    [HttpGet("blog")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublic(
        [FromQuery] int    page     = 1,
        [FromQuery] int    pageSize = 6,
        [FromQuery] string tag      = "",
        CancellationToken  ct       = default)
    {
        var query = db.BlogPosts
            .Include(p => p.BlogPostTags).ThenInclude(t => t.Tag)
            .Where(p => p.IsPublished);

        if (!string.IsNullOrWhiteSpace(tag))
            query = query.Where(p => p.BlogPostTags.Any(t => t.Tag.Slug == tag));

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(p => p.PublishedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<BlogPostSummaryDto>>.Paginated(
            items.Select(ToSummary).ToList(),
            page, pageSize, total));
    }

    // GET /api/v1/blog/:slug
    [HttpGet("blog/{slug}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetBySlug(string slug, CancellationToken ct)
    {
        var post = await db.BlogPosts
            .Include(p => p.BlogPostTags).ThenInclude(t => t.Tag)
            .FirstOrDefaultAsync(p => p.Slug == slug && p.IsPublished, ct)
            ?? throw new NotFoundException($"Post '{slug}' not found.");

        var tagIds = post.BlogPostTags.Select(t => t.TagId).ToList();
        var related = await db.BlogPosts
            .Include(p => p.BlogPostTags).ThenInclude(t => t.Tag)
            .Where(p => p.IsPublished && p.Id != post.Id
                     && p.BlogPostTags.Any(t => tagIds.Contains(t.TagId)))
            .OrderByDescending(p => p.PublishedAt)
            .Take(3)
            .ToListAsync(ct);

        var dto = new BlogPostDetailDto
        {
            Id           = post.Id,
            Title        = post.Title,
            Slug         = post.Slug,
            Excerpt      = post.Excerpt,
            Content      = post.Content,
            ThumbnailUrl = post.ThumbnailUrl,
            IsPublished  = post.IsPublished,
            PublishedAt  = post.PublishedAt,
            CreatedAt    = post.CreatedAt,
            ReadTimeMin  = CalcReadTime(post.Content),
            Tags         = post.BlogPostTags.Select(t => t.Tag.Name).ToList(),
            RelatedPosts = related.Select(ToSummary).ToList(),
        };
        return Ok(ApiResponse<BlogPostDetailDto>.Ok(dto));
    }

    // GET /api/v1/admin/blog
    [HttpGet("admin/blog")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAll(
        [FromQuery] string status   = "",
        [FromQuery] int    page     = 1,
        [FromQuery] int    pageSize = 10,
        CancellationToken  ct       = default)
    {
        var query = db.BlogPosts
            .Include(p => p.BlogPostTags).ThenInclude(t => t.Tag)
            .AsQueryable();

        if (status == "published") query = query.Where(p => p.IsPublished);
        else if (status == "draft") query = query.Where(p => !p.IsPublished);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(p => p.UpdatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return Ok(ApiResponse<IList<BlogPostSummaryDto>>.Paginated(
            items.Select(ToSummary).ToList(),
            page, pageSize, total));
    }

    // GET /api/v1/admin/blog/:id
    [HttpGet("admin/blog/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var post = await db.BlogPosts
            .Include(p => p.BlogPostTags).ThenInclude(t => t.Tag)
            .FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new NotFoundException($"Post {id} not found.");

        var dto = new BlogPostDetailDto
        {
            Id           = post.Id,
            Title        = post.Title,
            Slug         = post.Slug,
            Excerpt      = post.Excerpt,
            Content      = post.Content,
            ThumbnailUrl = post.ThumbnailUrl,
            IsPublished  = post.IsPublished,
            PublishedAt  = post.PublishedAt,
            CreatedAt    = post.CreatedAt,
            ReadTimeMin  = CalcReadTime(post.Content),
            Tags         = post.BlogPostTags.Select(t => t.Tag.Name).ToList(),
        };
        return Ok(ApiResponse<BlogPostDetailDto>.Ok(dto));
    }

    // POST /api/v1/admin/blog
    [HttpPost("admin/blog")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] UpsertBlogPostRequest req, CancellationToken ct)
    {
        var slug = string.IsNullOrWhiteSpace(req.Slug) ? GenerateSlug(req.Title) : req.Slug;
        if (await db.BlogPosts.AnyAsync(p => p.Slug == slug, ct))
            return UnprocessableEntity(ApiResponse<object>.Fail("A post with this slug already exists."));

        var post = new BlogPost
        {
            Title        = req.Title,
            Slug         = slug,
            Excerpt      = req.Excerpt,
            Content      = req.Content,
            ThumbnailUrl = req.ThumbnailUrl,
            IsPublished  = req.IsPublished,
            PublishedAt  = req.IsPublished ? DateTime.UtcNow : null,
            CreatedAt    = DateTime.UtcNow,
            UpdatedAt    = DateTime.UtcNow,
        };

        await AttachTagsAsync(post, req.Tags, ct);
        db.BlogPosts.Add(post);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<BlogPostSummaryDto>.Ok(ToSummary(post)));
    }

    // PUT /api/v1/admin/blog/:id
    [HttpPut("admin/blog/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpsertBlogPostRequest req, CancellationToken ct)
    {
        var post = await db.BlogPosts
            .Include(p => p.BlogPostTags)
            .FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new NotFoundException($"Post {id} not found.");

        var slug = string.IsNullOrWhiteSpace(req.Slug) ? GenerateSlug(req.Title) : req.Slug;
        if (await db.BlogPosts.AnyAsync(p => p.Slug == slug && p.Id != id, ct))
            return UnprocessableEntity(ApiResponse<object>.Fail("A post with this slug already exists."));

        post.Title        = req.Title;
        post.Slug         = slug;
        post.Excerpt      = req.Excerpt;
        post.Content      = req.Content;
        post.ThumbnailUrl = req.ThumbnailUrl;
        if (req.IsPublished && !post.IsPublished) post.PublishedAt = DateTime.UtcNow;
        post.IsPublished  = req.IsPublished;
        post.UpdatedAt    = DateTime.UtcNow;

        db.BlogPostTags.RemoveRange(post.BlogPostTags);
        await AttachTagsAsync(post, req.Tags, ct);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<BlogPostSummaryDto>.Ok(ToSummary(post)));
    }

    // PATCH /api/v1/admin/blog/:id/publish
    [HttpPatch("admin/blog/{id:int}/publish")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> TogglePublish(int id, [FromBody] PatchPublishRequest req, CancellationToken ct)
    {
        var post = await db.BlogPosts.FindAsync([id], ct)
            ?? throw new NotFoundException($"Post {id} not found.");
        if (req.IsPublished && post.PublishedAt is null) post.PublishedAt = DateTime.UtcNow;
        post.IsPublished = req.IsPublished;
        post.UpdatedAt   = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // DELETE /api/v1/admin/blog/:id
    [HttpDelete("admin/blog/{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var post = await db.BlogPosts
            .Include(p => p.BlogPostTags)
            .FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new NotFoundException($"Post {id} not found.");

        // Attempt to delete thumbnail from filesystem
        if (!string.IsNullOrEmpty(post.ThumbnailUrl))
        {
            try
            {
                var webRoot = env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot");
                var uri     = new Uri(post.ThumbnailUrl);
                var relPath = uri.AbsolutePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                var full    = Path.Combine(webRoot, relPath);
                if (System.IO.File.Exists(full)) System.IO.File.Delete(full);
            }
            catch { /* ignore filesystem errors */ }
        }

        db.BlogPosts.Remove(post);
        await db.SaveChangesAsync(ct);
        return Ok(ApiResponse<object>.Ok(new { }));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private async Task AttachTagsAsync(BlogPost post, IList<string> tagNames, CancellationToken ct)
    {
        foreach (var name in tagNames.Where(n => !string.IsNullOrWhiteSpace(n)).Distinct())
        {
            var slug = GenerateSlug(name);
            var tag  = await db.BlogTags.FirstOrDefaultAsync(t => t.Slug == slug, ct);
            if (tag is null)
            {
                tag = new BlogTag { Name = name.Trim(), Slug = slug };
                db.BlogTags.Add(tag);
                await db.SaveChangesAsync(ct);
            }
            post.BlogPostTags.Add(new BlogPostTag { BlogPostId = post.Id, TagId = tag.Id });
        }
    }

    private static string GenerateSlug(string input) =>
        Regex.Replace(input.ToLowerInvariant().Trim(), @"[^a-z0-9]+", "-").Trim('-');

    private static int CalcReadTime(string content)
    {
        var text = Regex.Replace(content ?? "", "<[^>]*>", " ");
        var words = text.Split([' ', '\n', '\r', '\t'], StringSplitOptions.RemoveEmptyEntries).Length;
        return (int)Math.Ceiling(words / 200.0);
    }

    private static BlogPostSummaryDto ToSummary(BlogPost p) => new()
    {
        Id           = p.Id,
        Title        = p.Title,
        Slug         = p.Slug,
        Excerpt      = p.Excerpt,
        ThumbnailUrl = p.ThumbnailUrl,
        IsPublished  = p.IsPublished,
        PublishedAt  = p.PublishedAt,
        CreatedAt    = p.CreatedAt,
        ReadTimeMin  = CalcReadTime(p.Content),
        Tags         = p.BlogPostTags.Select(t => t.Tag.Name).ToList(),
    };
}
