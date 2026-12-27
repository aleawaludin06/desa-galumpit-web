export type CategorySlug = "kuliner" | "kriya" | "pertanian-olahan" | "jasa";

export type StockStatus = "ada" | "po" | "habis";

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  shortLabel: string;
  description: string;
  icon: "UtensilsCrossed" | "Palette" | "Sprout" | "BriefcaseBusiness";
  accentNote: string;
}

export interface Umkm {
  id: string;
  slug: string;
  name: string;
  ownerName: string;
  categorySlug: CategorySlug;
  hamlet: string;
  address: string;
  whatsappNumber: string;
  operatingHours: string;
  establishedYear: number;
  verified: boolean;
  featured: boolean;
  shortBio: string;
  description: string;
  coverImage: string;
  tags: string[];
  waClicksMonth: number;
  createdAt: string;
}

export interface Product {
  id: string;
  slug: string;
  umkmId: string;
  name: string;
  categorySlug: CategorySlug;
  price: number;
  unit: string;
  stockStatus: StockStatus;
  minOrder: number;
  poEstimateDays?: number;
  featured: boolean;
  active: boolean;
  shortDescription: string;
  description: string;
  highlights: string[];
  images: string[];
  waClicksMonth: number;
  updatedAt: string;
}

export interface VillageOfficial {
  id: string;
  name: string;
  role: string;
  unit: string;
  phone: string;
  whatsappNumber: string;
  officeHours: string;
}

export interface VillageProfile {
  name: string;
  tagline: string;
  district: string;
  regency: string;
  province: string;
  postalCode: string;
  coordinates: {
    lat: number;
    lng: number;
    label: string;
  };
  officeAddress: string;
  officeEmail: string;
  officeHours: string;
  heroImage: string;
  profileImage: string;
  summary: string;
  historyParagraphs: string[];
  potentialHighlights: {
    label: string;
    value: string;
    note: string;
  }[];
  vision: string;
  missions: string[];
  hamlets: {
    name: string;
    specialty: string;
    householdsNote: string;
  }[];
  officials: VillageOfficial[];
  kknAttribution: string;
  dataNotice: string;
}

export interface WhatsappSettings {
  defaultAdminNumber: string;
  greetingHeader: string;
  closingFooter: string;
  includeProductLink: boolean;
  autoTrackClick: boolean;
}

export interface DashboardStats {
  activeProducts: number;
  registeredUmkm: number;
  waClicksThisMonth: number;
  readyStockProducts: number;
}
