using CreoliveDigital.Infrastructure.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("")]
public class SitemapController(AppDbContext db, IMemoryCache cache) : ControllerBase
{
    private const string CACHE_KEY = "sitemap_xml";
    private const string BASE_URL  = "https://creolive.digital";

    [HttpGet("sitemap.xml")]
    public async Task<IActionResult> Sitemap(CancellationToken ct)
    {
        if (!cache.TryGetValue(CACHE_KEY, out string? xml))
        {
            xml = await BuildSitemapAsync(ct);
            cache.Set(CACHE_KEY, xml, TimeSpan.FromMinutes(5));
        }
        return Content(xml!, "application/xml");
    }

    public static void InvalidateCache(IMemoryCache cache) => cache.Remove(CACHE_KEY);

    private async Task<string> BuildSitemapAsync(CancellationToken ct)
    {
        var slugs = await db.BlogPosts
            .Where(p => p.IsPublished)
            .Select(p => new { p.Slug, p.UpdatedAt })
            .ToListAsync(ct);

        var sb = new System.Text.StringBuilder();
        sb.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
        sb.AppendLine("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">");
        AppendUrl(sb, BASE_URL + "/",    "1.0", "weekly");
        AppendUrl(sb, BASE_URL + "/blog","0.8", "daily");
        foreach (var post in slugs)
            AppendUrl(sb, BASE_URL + "/blog/" + post.Slug, "0.7", "monthly", post.UpdatedAt);
        sb.AppendLine("</urlset>");
        return sb.ToString();
    }

    private static void AppendUrl(System.Text.StringBuilder sb, string loc, string priority, string changefreq, DateTime? lastmod = null)
    {
        sb.AppendLine("  <url>");
        sb.AppendLine("    <loc>" + loc + "</loc>");
        if (lastmod.HasValue)
            sb.AppendLine("    <lastmod>" + lastmod.Value.ToString("yyyy-MM-dd") + "</lastmod>");
        sb.AppendLine("    <changefreq>" + changefreq + "</changefreq>");
        sb.AppendLine("    <priority>" + priority + "</priority>");
        sb.AppendLine("  </url>");
    }
}
