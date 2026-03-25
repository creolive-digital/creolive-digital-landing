import { LucideIconData } from 'lucide-angular';

export interface Service {
  id: number;
  title: string;
  description: string;
  iconName: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ServiceCardViewModel {
  title: string;
  description: string;
  icon?: LucideIconData;
}
