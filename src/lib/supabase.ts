import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

/** Nama bucket Supabase Storage untuk foto produk & UMKM */
export const PRODUCT_IMAGES_BUCKET = "product-images";

/**
 * Bernilai `true` hanya ketika variabel lingkungan Supabase sudah diisi
 * dengan nilai yang valid (bukan placeholder dari `.env.local.example`).
 */
export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes("your-project-id") &&
    !supabaseAnonKey.includes("your-supabase-anon-key")
);

let cachedClient: SupabaseClient<Database> | null = null;

/**
 * Mengembalikan instance client Supabase yang aman.
 * Ketika env belum diisi, fungsi ini mengembalikan `null` sehingga aplikasi
 * tetap berjalan mulus memakai mock data tanpa runtime error.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }

  return cachedClient;
}

/**
 * Ringkasan status koneksi backend untuk kebutuhan UI admin / debugging.
 */
export function getBackendModeLabel(): string {
  return isSupabaseConfigured ? "Terhubung ke Supabase" : "Mode Data Mock Lokal";
}
