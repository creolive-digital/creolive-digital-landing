export interface PortfolioCategory {
  id: number;
  name: string;
  slug: string;
}

export interface PortfolioImage {
  id: number;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

export interface PortfolioItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  coverImageUrl: string;
  projectUrl: string | null;
  category: PortfolioCategory;
  images: PortfolioImage[];
  sortOrder: number;
  isActive: boolean;
}
