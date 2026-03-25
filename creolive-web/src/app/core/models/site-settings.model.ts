export interface SiteSettings {
  // General
  siteTitle: string;
  tagline: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  ctaText: string;
  // Hero
  heroHeadline: string;
  heroSubheadline: string;
  heroBgStyle: string;
  heroBgImageUrl: string;
  // Contact
  contactEmail: string;
  contactPhone: string;
  address: string;
  mapEmbedUrl: string;
  // Stats
  projectsCount: number;
  clientsCount: number;
  yearsExperience: number;
  satisfactionRate: number;
  // About (not yet in API — templates use fallback values)
  aboutTitle?: string;
  aboutBody?: string;
  missionStatement?: string;
  visionStatement?: string;
}
