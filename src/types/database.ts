import type { CategorySlug, StockStatus, VillageOfficial } from "@/types";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * Representasi skema tabel Supabase yang selaras 1-to-1 dengan `docs/supabase_schema.sql`.
 */
export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          slug: CategorySlug;
          name: string;
          short_label: string;
          description: string;
          icon: "UtensilsCrossed" | "Palette" | "Sprout" | "BriefcaseBusiness";
          accent_note: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: CategorySlug;
          name: string;
          short_label: string;
          description?: string;
          icon?: "UtensilsCrossed" | "Palette" | "Sprout" | "BriefcaseBusiness";
          accent_note?: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      umkm: {
        Row: {
          id: string;
          slug: string;
          name: string;
          owner_name: string;
          category_slug: CategorySlug;
          hamlet: string;
          address: string;
          whatsapp_number: string;
          operating_hours: string;
          established_year: number;
          verified: boolean;
          featured: boolean;
          short_bio: string;
          description: string;
          cover_image: string;
          tags: string[];
          wa_clicks_month: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          owner_name: string;
          category_slug: CategorySlug;
          hamlet: string;
          address?: string;
          whatsapp_number: string;
          operating_hours?: string;
          established_year?: number;
          verified?: boolean;
          featured?: boolean;
          short_bio?: string;
          description?: string;
          cover_image?: string;
          tags?: string[];
          wa_clicks_month?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["umkm"]["Insert"]>;
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          slug: string;
          umkm_id: string;
          name: string;
          category_slug: CategorySlug;
          price: number;
          unit: string;
          stock_status: StockStatus;
          min_order: number;
          po_estimate_days: number | null;
          featured: boolean;
          active: boolean;
          short_description: string;
          description: string;
          highlights: string[];
          images: string[];
          wa_clicks_month: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          umkm_id: string;
          name: string;
          category_slug: CategorySlug;
          price?: number;
          unit?: string;
          stock_status?: StockStatus;
          min_order?: number;
          po_estimate_days?: number | null;
          featured?: boolean;
          active?: boolean;
          short_description?: string;
          description?: string;
          highlights?: string[];
          images?: string[];
          wa_clicks_month?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [];
      };
      village_profile: {
        Row: {
          id: number;
          name: string;
          tagline: string;
          district: string;
          regency: string;
          province: string;
          postal_code: string;
          coordinates: {
            lat: number;
            lng: number;
            label: string;
          };
          office_address: string;
          office_email: string;
          office_hours: string;
          hero_image: string;
          profile_image: string;
          summary: string;
          history_paragraphs: string[];
          potential_highlights: {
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
          kkn_attribution: string;
          data_notice: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          tagline?: string;
          district?: string;
          regency?: string;
          province?: string;
          postal_code?: string;
          coordinates?: Database["public"]["Tables"]["village_profile"]["Row"]["coordinates"];
          office_address?: string;
          office_email?: string;
          office_hours?: string;
          hero_image?: string;
          profile_image?: string;
          summary?: string;
          history_paragraphs?: string[];
          potential_highlights?: Database["public"]["Tables"]["village_profile"]["Row"]["potential_highlights"];
          vision?: string;
          missions?: string[];
          hamlets?: Database["public"]["Tables"]["village_profile"]["Row"]["hamlets"];
          officials?: VillageOfficial[];
          kkn_attribution?: string;
          data_notice?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["village_profile"]["Insert"]>;
        Relationships: [];
      };
      wa_settings: {
        Row: {
          id: number;
          default_admin_number: string;
          greeting_header: string;
          closing_footer: string;
          include_product_link: boolean;
          auto_track_click: boolean;
          updated_at: string;
        };
        Insert: {
          id?: number;
          default_admin_number?: string;
          greeting_header?: string;
          closing_footer?: string;
          include_product_link?: boolean;
          auto_track_click?: boolean;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["wa_settings"]["Insert"]>;
        Relationships: [];
      };
      wa_click_logs: {
        Row: {
          id: string;
          product_id: string | null;
          umkm_id: string | null;
          source_page: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id?: string | null;
          umkm_id?: string | null;
          source_page?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["wa_click_logs"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      record_wa_click: {
        Args: {
          p_product_id: string | null;
          p_umkm_id: string | null;
          p_source_page?: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
