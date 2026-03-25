export interface Testimonial {
  id: number;
  clientName: string;
  clientTitle: string;
  clientCompany: string;
  avatarUrl: string | null;
  message: string;
  rating: number;
  sortOrder: number;
  isActive: boolean;
}
