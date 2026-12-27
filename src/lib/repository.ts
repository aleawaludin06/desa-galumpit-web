import type {
  Category,
  CategorySlug,
  Product,
  Umkm,
  VillageProfile,
  WhatsappSettings,
} from "@/types";
import type { Database } from "@/types/database";
import {
  CATEGORIES,
  DEFAULT_WA_SETTINGS,
  INITIAL_PRODUCTS,
  INITIAL_UMKM,
  VILLAGE_PROFILE,
} from "@/data/mock";
import {
  getSupabaseClient,
  PRODUCT_IMAGES_BUCKET,
} from "@/lib/supabase";

type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type UmkmRow = Database["public"]["Tables"]["umkm"]["Row"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type VillageProfileRow = Database["public"]["Tables"]["village_profile"]["Row"];
type WaSettingsRow = Database["public"]["Tables"]["wa_settings"]["Row"];

// ---------------------------------------------------------------------------
// Mapper DB (snake_case) <-> Domain UI (camelCase)
// ---------------------------------------------------------------------------

function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortLabel: row.short_label,
    description: row.description,
    icon: row.icon,
    accentNote: row.accent_note,
  };
}

function mapUmkmRow(row: UmkmRow): Umkm {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    ownerName: row.owner_name,
    categorySlug: row.category_slug,
    hamlet: row.hamlet,
    address: row.address,
    whatsappNumber: row.whatsapp_number,
    operatingHours: row.operating_hours,
    establishedYear: row.established_year,
    verified: row.verified,
    featured: row.featured,
    shortBio: row.short_bio,
    description: row.description,
    coverImage: row.cover_image,
    tags: Array.isArray(row.tags) ? row.tags : [],
    waClicksMonth: row.wa_clicks_month ?? 0,
    createdAt: row.created_at.slice(0, 10),
  };
}

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    umkmId: row.umkm_id,
    name: row.name,
    categorySlug: row.category_slug,
    price: row.price,
    unit: row.unit,
    stockStatus: row.stock_status,
    minOrder: row.min_order,
    poEstimateDays: row.po_estimate_days ?? undefined,
    featured: row.featured,
    active: row.active,
    shortDescription: row.short_description,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    images: Array.isArray(row.images) ? row.images : [],
    waClicksMonth: row.wa_clicks_month ?? 0,
    updatedAt: row.updated_at.slice(0, 10),
  };
}

function mapVillageProfileRow(row: VillageProfileRow): VillageProfile {
  return {
    name: row.name,
    tagline: row.tagline,
    district: row.district,
    regency: row.regency,
    province: row.province,
    postalCode: row.postal_code,
    coordinates: row.coordinates ?? VILLAGE_PROFILE.coordinates,
    officeAddress: row.office_address,
    officeEmail: row.office_email,
    officeHours: row.office_hours,
    heroImage: row.hero_image,
    profileImage: row.profile_image,
    summary: row.summary,
    historyParagraphs: Array.isArray(row.history_paragraphs)
      ? row.history_paragraphs
      : VILLAGE_PROFILE.historyParagraphs,
    potentialHighlights: Array.isArray(row.potential_highlights)
      ? row.potential_highlights
      : VILLAGE_PROFILE.potentialHighlights,
    vision: row.vision,
    missions: Array.isArray(row.missions) ? row.missions : VILLAGE_PROFILE.missions,
    hamlets: Array.isArray(row.hamlets) ? row.hamlets : VILLAGE_PROFILE.hamlets,
    officials: Array.isArray(row.officials) ? row.officials : VILLAGE_PROFILE.officials,
    kknAttribution: row.kkn_attribution,
    dataNotice: row.data_notice,
  };
}

function mapWaSettingsRow(row: WaSettingsRow): WhatsappSettings {
  return {
    defaultAdminNumber: row.default_admin_number,
    greetingHeader: row.greeting_header,
    closingFooter: row.closing_footer,
    includeProductLink: row.include_product_link,
    autoTrackClick: row.auto_track_click,
  };
}

// ---------------------------------------------------------------------------
// Query Publik (Fallback aman ke mock.ts bila env kosong / tabel belum ada)
// ---------------------------------------------------------------------------

export interface DataFetchResult<T> {
  data: T;
  source: "supabase" | "mock";
  error?: string;
}

export async function fetchCategories(): Promise<DataFetchResult<Category[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: CATEGORIES, source: "mock" };

  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) throw error;
    if (!data || data.length === 0) {
      return { data: CATEGORIES, source: "mock" };
    }
    return { data: data.map(mapCategoryRow), source: "supabase" };
  } catch (err) {
    return {
      data: CATEGORIES,
      source: "mock",
      error: err instanceof Error ? err.message : "Gagal memuat kategori dari Supabase.",
    };
  }
}

export async function fetchUmkmList(): Promise<DataFetchResult<Umkm[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: INITIAL_UMKM, source: "mock" };

  try {
    const { data, error } = await supabase
      .from("umkm")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!data || data.length === 0) {
      return { data: INITIAL_UMKM, source: "mock" };
    }
    return { data: data.map(mapUmkmRow), source: "supabase" };
  } catch (err) {
    return {
      data: INITIAL_UMKM,
      source: "mock",
      error: err instanceof Error ? err.message : "Gagal memuat UMKM dari Supabase.",
    };
  }
}

export async function fetchProducts(options?: {
  includeInactive?: boolean;
}): Promise<DataFetchResult<Product[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: INITIAL_PRODUCTS, source: "mock" };

  try {
    let query = supabase
      .from("products")
      .select("*")
      .order("updated_at", { ascending: false });

    if (!options?.includeInactive) {
      query = query.eq("active", true);
    }

    const { data, error } = await query;

    if (error) throw error;
    if (!data || data.length === 0) {
      return { data: INITIAL_PRODUCTS, source: "mock" };
    }
    return { data: data.map(mapProductRow), source: "supabase" };
  } catch (err) {
    return {
      data: INITIAL_PRODUCTS,
      source: "mock",
      error: err instanceof Error ? err.message : "Gagal memuat produk dari Supabase.",
    };
  }
}

export async function fetchProductBySlug(
  slug: string
): Promise<DataFetchResult<Product | null>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      data: INITIAL_PRODUCTS.find((p) => p.slug === slug) ?? null,
      source: "mock",
    };
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      const mockMatch = INITIAL_PRODUCTS.find((p) => p.slug === slug) ?? null;
      return { data: mockMatch, source: "mock" };
    }
    return { data: mapProductRow(data), source: "supabase" };
  } catch (err) {
    return {
      data: INITIAL_PRODUCTS.find((p) => p.slug === slug) ?? null,
      source: "mock",
      error: err instanceof Error ? err.message : "Gagal memuat detail produk.",
    };
  }
}

export async function fetchVillageProfile(): Promise<DataFetchResult<VillageProfile>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: VILLAGE_PROFILE, source: "mock" };

  try {
    const { data, error } = await supabase
      .from("village_profile")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;
    if (!data) return { data: VILLAGE_PROFILE, source: "mock" };
    return { data: mapVillageProfileRow(data), source: "supabase" };
  } catch (err) {
    return {
      data: VILLAGE_PROFILE,
      source: "mock",
      error: err instanceof Error ? err.message : "Gagal memuat profil desa.",
    };
  }
}

export async function fetchWaSettings(): Promise<DataFetchResult<WhatsappSettings>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: DEFAULT_WA_SETTINGS, source: "mock" };

  try {
    const { data, error } = await supabase
      .from("wa_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;
    if (!data) return { data: DEFAULT_WA_SETTINGS, source: "mock" };
    return { data: mapWaSettingsRow(data), source: "supabase" };
  } catch (err) {
    return {
      data: DEFAULT_WA_SETTINGS,
      source: "mock",
      error: err instanceof Error ? err.message : "Gagal memuat pengaturan WA.",
    };
  }
}

/**
 * Mencatat klik tombol Pesan via WhatsApp melalui RPC `record_wa_click`.
 * Gagal diam-diam bila Supabase belum dikonfigurasi / belum menjalankan SQL.
 */
export async function logWaClick(params: {
  productId: string | null;
  umkmId: string | null;
  sourcePage: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    await supabase.rpc("record_wa_click", {
      p_product_id: params.productId,
      p_umkm_id: params.umkmId,
      p_source_page: params.sourcePage,
    });
  } catch {
    // Jangan ganggu alur pembeli membuka WhatsApp jika pencatatan gagal.
  }
}

// ---------------------------------------------------------------------------
// CRUD Admin (Wajib session authenticated di Supabase; RLS akan memvalidasi)
// ---------------------------------------------------------------------------

export async function upsertProductRecord(
  product: Product,
  isEditing: boolean
): Promise<Product> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const payload: Database["public"]["Tables"]["products"]["Insert"] = {
    id: product.id,
    slug: product.slug,
    umkm_id: product.umkmId,
    name: product.name,
    category_slug: product.categorySlug,
    price: product.price,
    unit: product.unit,
    stock_status: product.stockStatus,
    min_order: product.minOrder,
    po_estimate_days: product.poEstimateDays ?? null,
    featured: product.featured,
    active: product.active,
    short_description: product.shortDescription,
    description: product.description,
    highlights: product.highlights,
    images: product.images,
  };

  if (isEditing) {
    const { data, error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", product.id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapProductRow(data);
  }

  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapProductRow(data);
}

export async function deleteProductRecord(productId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (error) throw new Error(error.message);
}

export async function upsertUmkmRecord(
  umkm: Umkm,
  isEditing: boolean
): Promise<Umkm> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const payload: Database["public"]["Tables"]["umkm"]["Insert"] = {
    id: umkm.id,
    slug: umkm.slug,
    name: umkm.name,
    owner_name: umkm.ownerName,
    category_slug: umkm.categorySlug,
    hamlet: umkm.hamlet,
    address: umkm.address,
    whatsapp_number: umkm.whatsappNumber,
    operating_hours: umkm.operatingHours,
    established_year: umkm.establishedYear,
    verified: umkm.verified,
    featured: umkm.featured,
    short_bio: umkm.shortBio,
    description: umkm.description,
    cover_image: umkm.coverImage,
    tags: umkm.tags,
  };

  if (isEditing) {
    const { data, error } = await supabase
      .from("umkm")
      .update(payload)
      .eq("id", umkm.id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapUmkmRow(data);
  }

  const { data, error } = await supabase
    .from("umkm")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapUmkmRow(data);
}

export async function deleteUmkmRecord(umkmId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const { error } = await supabase
    .from("umkm")
    .delete()
    .eq("id", umkmId);

  if (error) throw new Error(error.message);
}

export async function updateVillageProfileRecord(patch: {
  vision: string;
  officeAddress: string;
  officeHours: string;
  officeEmail?: string;
  tagline?: string;
}): Promise<VillageProfile> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const { data, error } = await supabase
    .from("village_profile")
    .update({
      vision: patch.vision,
      office_address: patch.officeAddress,
      office_hours: patch.officeHours,
      ...(patch.officeEmail !== undefined ? { office_email: patch.officeEmail } : {}),
      ...(patch.tagline !== undefined ? { tagline: patch.tagline } : {}),
    })
    .eq("id", 1)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapVillageProfileRow(data);
}

export async function updateWaSettingsRecord(
  settings: WhatsappSettings
): Promise<WhatsappSettings> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const { data, error } = await supabase
    .from("wa_settings")
    .upsert(
      {
        id: 1,
        default_admin_number: settings.defaultAdminNumber,
        greeting_header: settings.greetingHeader,
        closing_footer: settings.closingFooter,
        include_product_link: settings.includeProductLink,
        auto_track_click: settings.autoTrackClick,
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapWaSettingsRow(data);
}

// ---------------------------------------------------------------------------
// Upload Foto ke Supabase Storage (`product-images`)
// ---------------------------------------------------------------------------

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadProductImage(
  file: File,
  folder: "products" | "umkm" = "products"
): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Format file harus JPG, PNG, WebP, atau GIF.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const safeBase = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${folder}/${safeBase}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

export type { CategorySlug };
