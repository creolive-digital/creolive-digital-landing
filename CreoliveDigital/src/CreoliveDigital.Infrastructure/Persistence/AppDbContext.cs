using CreoliveDigital.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CreoliveDigital.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<SiteSetting> SiteSettings => Set<SiteSetting>();
    public DbSet<NavItem> NavItems => Set<NavItem>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<PortfolioCategory> PortfolioCategories => Set<PortfolioCategory>();
    public DbSet<PortfolioItem> PortfolioItems => Set<PortfolioItem>();
    public DbSet<PortfolioImage> PortfolioImages => Set<PortfolioImage>();
    public DbSet<Testimonial> Testimonials => Set<Testimonial>();
    public DbSet<BlogPost> BlogPosts => Set<BlogPost>();
    public DbSet<BlogTag> BlogTags => Set<BlogTag>();
    public DbSet<BlogPostTag> BlogPostTags => Set<BlogPostTag>();
    public DbSet<ContactSubmission> ContactSubmissions => Set<ContactSubmission>();
    public DbSet<SocialMedia> SocialMedia => Set<SocialMedia>();
    public DbSet<Admin> Admins => Set<Admin>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ── BlogPostTag — composite primary key ────────────────────────────
        modelBuilder.Entity<BlogPostTag>()
            .HasKey(bpt => new { bpt.BlogPostId, bpt.TagId });

        modelBuilder.Entity<BlogPostTag>()
            .HasOne(bpt => bpt.BlogPost)
            .WithMany(bp => bp.BlogPostTags)
            .HasForeignKey(bpt => bpt.BlogPostId);

        modelBuilder.Entity<BlogPostTag>()
            .HasOne(bpt => bpt.Tag)
            .WithMany(bt => bt.BlogPostTags)
            .HasForeignKey(bpt => bpt.TagId);

        // ── Indexes ────────────────────────────────────────────────────────
        modelBuilder.Entity<BlogPost>()
            .HasIndex(bp => bp.Slug)
            .IsUnique()
            .HasDatabaseName("IX_BlogPosts_Slug");

        modelBuilder.Entity<BlogPost>()
            .HasIndex(bp => new { bp.IsPublished, bp.PublishedAt })
            .HasDatabaseName("IX_BlogPosts_IsPublished_PublishedAt");

        modelBuilder.Entity<PortfolioItem>()
            .HasIndex(pi => new { pi.CategoryId, pi.IsActive })
            .HasDatabaseName("IX_Portfolio_CategoryId_IsActive");

        modelBuilder.Entity<NavItem>()
            .HasIndex(ni => new { ni.IsVisible, ni.SortOrder })
            .HasDatabaseName("IX_NavItems_IsVisible_SortOrder");

        modelBuilder.Entity<ContactSubmission>()
            .HasIndex(cs => cs.SubmittedAt)
            .HasDatabaseName("IX_Contact_SubmittedAt");

        modelBuilder.Entity<ContactSubmission>()
            .HasIndex(cs => cs.IsRead)
            .HasDatabaseName("IX_Contact_IsRead");

        modelBuilder.Entity<Admin>()
            .HasIndex(a => a.Username)
            .IsUnique()
            .HasDatabaseName("IX_Admins_Username");

        // ── Column lengths ─────────────────────────────────────────────────
        modelBuilder.Entity<Admin>(e =>
        {
            e.Property(a => a.Username).HasMaxLength(100);
            e.Property(a => a.Email).HasMaxLength(255);
            e.Property(a => a.PasswordHash).HasMaxLength(255);
            e.Property(a => a.RefreshToken).HasMaxLength(500);
        });

        modelBuilder.Entity<BlogPost>(e =>
        {
            e.Property(bp => bp.Slug).HasMaxLength(300);
            e.Property(bp => bp.Title).HasMaxLength(300);
            e.Property(bp => bp.Excerpt).HasMaxLength(500);
        });

        modelBuilder.Entity<BlogTag>(e =>
        {
            e.Property(bt => bt.Name).HasMaxLength(100);
            e.Property(bt => bt.Slug).HasMaxLength(100);
        });

        modelBuilder.Entity<NavItem>(e =>
        {
            e.Property(n => n.Label).HasMaxLength(100);
            e.Property(n => n.Href).HasMaxLength(500);
        });

        modelBuilder.Entity<Service>(e =>
        {
            e.Property(s => s.Title).HasMaxLength(200);
            e.Property(s => s.IconClass).HasMaxLength(100);
            e.Property(s => s.ImageUrl).HasMaxLength(500);
        });

        modelBuilder.Entity<ContactSubmission>(e =>
        {
            e.Property(cs => cs.FullName).HasMaxLength(200);
            e.Property(cs => cs.Email).HasMaxLength(255);
            e.Property(cs => cs.Phone).HasMaxLength(50);
            e.Property(cs => cs.BudgetRange).HasMaxLength(100);
            e.Property(cs => cs.PreferredContact).HasMaxLength(50);
        });

        // ── Seed Data ──────────────────────────────────────────────────────
        // BCrypt hash of "Admin@123!" with work factor 12
        // Change this password immediately after first login in production.
        const string seedPasswordHash = "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeuZxMBjOTMc6pUAu";

        modelBuilder.Entity<Admin>().HasData(new Admin
        {
            Id = 1,
            Username = "admin",
            Email = "admin@creolive.digital",
            PasswordHash = seedPasswordHash,
            CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
        });

        modelBuilder.Entity<SiteSetting>().HasData(new SiteSetting
        {
            Id = 1,
            SiteTitle = "Creolive Digital",
            Tagline = "Where Imagination Becomes Real",
            CtaText = "Let's Build Together",
            ContactEmail = "hello@creolive.digital",
            ContactPhone = "",
            Address = "",
            LogoUrl = "",
            FaviconUrl = "",
            MapEmbedUrl = "",
            UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
        });

        modelBuilder.Entity<NavItem>().HasData(
            new NavItem { Id = 1, Label = "Home",        Href = "#hero",        SortOrder = 1, IsVisible = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new NavItem { Id = 2, Label = "About",       Href = "#about",       SortOrder = 2, IsVisible = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new NavItem { Id = 3, Label = "Services",    Href = "#services",    SortOrder = 3, IsVisible = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new NavItem { Id = 4, Label = "Portfolio",   Href = "#portfolio",   SortOrder = 4, IsVisible = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new NavItem { Id = 5, Label = "Contact",     Href = "#contact",     SortOrder = 5, IsVisible = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );
    }
}
