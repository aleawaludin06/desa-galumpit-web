/**
 * Utilitas pemrosesan nomor & draf pesan WhatsApp yang aman.
 * - Membersihkan karakter aneh/kontrol agar URL `wa.me` selalu valid.
 * - Mengonversi format lokal Indonesia (`08...`, `8...`, `+62...`) ke `628...`.
 */

const MIN_PHONE_DIGITS = 9;
const MAX_PHONE_DIGITS = 15;
const MAX_TEXT_LENGTH = 500;

/**
 * Menghapus karakter kontrol, emoji rusak, serta spasi berlebih dari teks input pembeli.
 */
export function sanitizeMessageText(input: string, maxLength = MAX_TEXT_LENGTH): string {
  if (!input) return "";

  return input
    // Hapus karakter kontrol ASCII dan zero-width characters
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\uFEFF]/g, " ")
    // Hapus sudut/backtick/karakter yang sering memicu masalah parsing markdown WA tidak disengaja
    .replace(/[<>`]/g, "")
    // Rapikan spasi dan baris baru berlebih
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

/**
 * Menormalkan nomor telepon ke format internasional angka saja (contoh: `6281234567890`).
 * Mengembalikan string kosong jika nomor tidak valid.
 */
export function normalizeWhatsappNumber(rawPhone: string): string {
  const digitsOnly = (rawPhone ?? "").replace(/\D/g, "");
  if (!digitsOnly) return "";

  let normalized = digitsOnly;

  // Hilangkan awalan internasional 00 (misal 0062...)
  if (normalized.startsWith("00")) {
    normalized = normalized.slice(2);
  }

  // Konversi format lokal 08xx -> 628xx
  if (normalized.startsWith("0")) {
    normalized = `62${normalized.slice(1)}`;
  } else if (normalized.startsWith("8")) {
    // Jika user langsung menulis 812... tanpa 0 atau 62
    normalized = `62${normalized}`;
  }

  if (normalized.length < MIN_PHONE_DIGITS || normalized.length > MAX_PHONE_DIGITS) {
    return "";
  }

  return normalized;
}

/**
 * Format nomor telepon agar mudah dibaca manusia di UI (contoh: `+62 812-3456-7890`).
 */
export function formatDisplayPhone(rawPhone: string): string {
  const normalized = normalizeWhatsappNumber(rawPhone);
  if (!normalized) return rawPhone;

  if (normalized.startsWith("62")) {
    const rest = normalized.slice(2);
    const groups = rest.match(/(\d{1,3})(\d{1,4})(\d{1,4})(\d*)/);
    if (groups) {
      return `+62 ${[groups[1], groups[2], groups[3], groups[4]].filter(Boolean).join("-")}`;
    }
  }

  return `+${normalized}`;
}

export interface ProductOrderMessageParams {
  umkmName: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  buyerName?: string;
  buyerNote?: string;
  productUrl?: string;
  stockStatus?: "ada" | "po" | "habis";
  greetingHeader?: string;
  closingFooter?: string;
}

function formatIdrPlain(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Menyusun draf pesan pemesanan produk untuk WhatsApp UMKM.
 */
export function buildProductOrderMessage(params: ProductOrderMessageParams): string {
  const safeUmkm = sanitizeMessageText(params.umkmName, 80);
  const safeProduct = sanitizeMessageText(params.productName, 100);
  const safeUnit = sanitizeMessageText(params.unit, 30) || "pcs";
  const safeQty = Math.max(1, Math.min(999, Math.floor(params.quantity || 1)));
  const subtotal = safeQty * Math.max(0, params.unitPrice || 0);
  const safeBuyerName = sanitizeMessageText(params.buyerName ?? "", 80);
  const safeBuyerNote = sanitizeMessageText(params.buyerNote ?? "", 300);

  const header =
    sanitizeMessageText(params.greetingHeader ?? "", 160) ||
    `Halo ${safeUmkm}, saya ingin memesan produk dari Portal UMKM Desa Galumpit.`;

  const lines: string[] = [
    header,
    "",
    "Rincian Pesanan:",
    `- Produk: ${safeProduct}`,
    `- Jumlah: ${safeQty} ${safeUnit}`,
    `- Harga Satuan: ${formatIdrPlain(params.unitPrice)}`,
    `- Estimasi Subtotal: ${formatIdrPlain(subtotal)}`,
  ];

  if (params.stockStatus === "po") {
    lines.push("- Status: Pre-Order (PO) — mohon info jadwal siap kirim");
  }

  if (safeBuyerName) {
    lines.push(`- Nama Pembeli: ${safeBuyerName}`);
  }

  if (safeBuyerNote) {
    lines.push(`- Catatan: ${safeBuyerNote}`);
  }

  if (params.productUrl) {
    const cleanUrl = params.productUrl.trim();
    if (/^https?:\/\//i.test(cleanUrl)) {
      lines.push("", `Tautan Produk: ${cleanUrl}`);
    }
  }

  const footer =
    sanitizeMessageText(params.closingFooter ?? "", 160) ||
    "Mohon konfirmasi ketersediaan stok dan metode pengambilan/pengiriman. Terima kasih.";

  lines.push("", footer);

  return lines.join("\n");
}

/**
 * Membangun tautan `https://wa.me/<nomor>` (opsional `?text=<pesan>`) yang aman.
 * Membersihkan karakter non-digit dan mengubah awalan `0` menjadi `62` (mempertahankan `62`).
 * Mengembalikan `null` jika nomor kosong atau tidak valid.
 */
export function buildWhatsAppLink(phone: string, text?: string): string | null {
  const normalizedPhone = normalizeWhatsappNumber(phone);
  if (!normalizedPhone) return null;

  const cleanText = sanitizeMessageText(text ?? "", 1200);
  const query = cleanText ? `?text=${encodeURIComponent(cleanText)}` : "";
  return `https://wa.me/${normalizedPhone}${query}`;
}

/**
 * Alias kompatibilitas untuk menyusun tautan `https://wa.me/<nomor>?text=<pesan>`.
 */
export function buildWhatsappUrl(rawPhone: string, message: string): string | null {
  return buildWhatsAppLink(rawPhone, message);
}
