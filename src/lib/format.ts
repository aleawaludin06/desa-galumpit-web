import type { CategorySlug, StockStatus } from "@/types";

export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

export function formatNumberId(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export const STOCK_STATUS_META: Record<
  StockStatus,
  {
    label: string;
    shortLabel: string;
    dotClass: string;
    badgeClass: string;
  }
> = {
  ada: {
    label: "Tersedia",
    shortLabel: "Ada",
    dotClass: "bg-emerald-600",
    badgeClass: "bg-[#E6F1EB] text-[#1D4B34] border-[#C6DFD1]",
  },
  po: {
    label: "Pre-Order (PO)",
    shortLabel: "PO",
    dotClass: "bg-[#B8892E]",
    badgeClass: "bg-[#FBF3E0] text-[#7A5817] border-[#EBD4A0]",
  },
  habis: {
    label: "Stok Habis",
    shortLabel: "Habis",
    dotClass: "bg-stone-500",
    badgeClass: "bg-stone-100 text-stone-600 border-stone-200",
  },
};

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  kuliner: "Kuliner",
  kriya: "Kriya",
  "pertanian-olahan": "Pertanian/Olahan",
  jasa: "Jasa",
};
