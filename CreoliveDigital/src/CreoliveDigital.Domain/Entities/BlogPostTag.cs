namespace CreoliveDigital.Domain.Entities;

public class BlogPostTag
{
    public int BlogPostId { get; set; }
    public int TagId { get; set; }

    public BlogPost BlogPost { get; set; } = null!;
    public BlogTag Tag { get; set; } = null!;
}
