export interface BlogTag {
  id: number;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: string | null;
  readTimeMinutes: number;
  tags: BlogTag[];
  isPublished: boolean;
}

/** Matches the backend BlogPostSummaryDto field names */
export interface BlogPostSummaryDto {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  readTimeMin: number;
  tags: string[];
  isPublished: boolean;
}
