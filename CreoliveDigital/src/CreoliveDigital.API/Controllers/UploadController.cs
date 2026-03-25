using CreoliveDigital.Application.Common;
using CreoliveDigital.Application.DTOs.Upload;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

namespace CreoliveDigital.API.Controllers;

[ApiController]
[Route("api/v1/admin")]
[Authorize(Roles = "admin")]
public class UploadController(IWebHostEnvironment env) : ControllerBase
{
    private static readonly HashSet<string> AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    private static readonly HashSet<string> AllowedMimeTypes  = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    private const long MaxFileSize = 5 * 1024 * 1024; // 5 MB

    // POST /api/v1/admin/upload
    [HttpPost("upload")]
    [RequestSizeLimit(6_000_000)]
    public async Task<IActionResult> Upload(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(ApiResponse<object>.Fail("No file provided."));

        if (file.Length > MaxFileSize)
            return BadRequest(ApiResponse<object>.Fail("File exceeds the 5 MB limit."));

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            return BadRequest(ApiResponse<object>.Fail("File type not allowed. Accepted: jpg, png, webp, gif."));

        if (!AllowedMimeTypes.Contains(file.ContentType.ToLowerInvariant()))
            return BadRequest(ApiResponse<object>.Fail("Invalid content type."));

        // Destination folder
        var uploadsRoot = Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"), "uploads");
        var thumbsRoot  = Path.Combine(uploadsRoot, "thumbs");
        Directory.CreateDirectory(uploadsRoot);
        Directory.CreateDirectory(thumbsRoot);

        var guid         = Guid.NewGuid().ToString("N");
        var saveExt      = ext == ".gif" ? ".gif" : ".webp"; // keep GIF animated; convert others to WebP
        var originalName = $"{guid}{ext}";
        var thumbName    = $"{guid}_thumb{saveExt}";
        var originalPath = Path.Combine(uploadsRoot, originalName);
        var thumbPath    = Path.Combine(thumbsRoot, thumbName);

        // Save original
        await using (var stream = System.IO.File.Create(originalPath))
            await file.CopyToAsync(stream, ct);

        // Generate thumbnail (skip for GIF to preserve animation)
        if (ext != ".gif")
        {
            using var img = await Image.LoadAsync(originalPath, ct);
            img.Mutate(x => x.Resize(new ResizeOptions
            {
                Mode   = ResizeMode.Max,
                Size   = new Size(400, 0),
            }));
            await img.SaveAsWebpAsync(thumbPath, ct);
        }
        else
        {
            System.IO.File.Copy(originalPath, thumbPath, overwrite: true);
        }

        var baseUrl      = $"{Request.Scheme}://{Request.Host}";
        var originalUrl  = $"{baseUrl}/uploads/{originalName}";
        var thumbnailUrl = $"{baseUrl}/uploads/thumbs/{thumbName}";

        return Ok(ApiResponse<UploadResultDto>.Ok(new UploadResultDto
        {
            OriginalUrl  = originalUrl,
            ThumbnailUrl = thumbnailUrl,
        }));
    }
}
