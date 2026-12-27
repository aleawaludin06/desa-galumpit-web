"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  LayoutGrid,
  RotateCcw,
  Search,
  Store,
  X,
} from "lucide-react";
import type { Category, CategorySlug, Product, StockStatus, Umkm } from "@/types";
import { CATEGORIES, INITIAL_PRODUCTS, INITIAL_UMKM } from "@/data/mock";
import { STOCK_STATUS_META } from "@/lib/format";
import { ProductCard } from "@/components/ui/ProductCard";
import { UmkmCard } from "@/components/ui/UmkmCard";

type ViewMode = "produk" | "umkm";

const VALID_CATEGORIES: CategorySlug[] = [
  "kuliner",
  "kriya",
  "pertanian-olahan",
  "jasa",
];

const STOCK_FILTERS: { value: "semua" | StockStatus; label: string }[] = [
  { value: "semua", label: "Semua Status" },
  { value: "ada", label: "Ada" },
  { value: "po", label: "PO" },
  { value: "habis", label: "Habis" },
];

interface UmkmDirectoryClientProps {
  categories?: Category[];
  products?: Product[];
  umkmList?: Umkm[];
}

export function UmkmDirectoryClient({
  categories = CATEGORIES,
  products = INITIAL_PRODUCTS,
  umkmList = INITIAL_UMKM,
}: UmkmDirectoryClientProps) {
  const searchParams = useSearchParams();

  const initialCategoryParam = searchParams.get("kategori") as CategorySlug | null;
  const initialCategory: "semua" | CategorySlug =
    initialCategoryParam && VALID_CATEGORIES.includes(initialCategoryParam)
      ? initialCategoryParam
      : "semua";

  const initialViewParam = searchParams.get("tampilan");
  const initialView: ViewMode = initialViewParam === "umkm" ? "umkm" : "produk";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"semua" | CategorySlug>(
    initialCategory
  );
  const [selectedStock, setSelectedStock] = useState<"semua" | StockStatus>("semua");
  const [selectedUmkmId, setSelectedUmkmId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(initialView);

  const activeProducts = useMemo(
    () => products.filter((p) => p.active),
    [products]
  );

  const umkmById = useMemo(
    () => new Map(umkmList.map((u) => [u.id, u])),
    [umkmList]
  );

  const productCountByUmkm = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of activeProducts) {
      counts.set(product.umkmId, (counts.get(product.umkmId) ?? 0) + 1);
    }
    return counts;
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return activeProducts.filter((product) => {
      if (selectedCategory !== "semua" && product.categorySlug !== selectedCategory) {
        return false;
      }
      if (selectedStock !== "semua" && product.stockStatus !== selectedStock) {
        return false;
      }
      if (selectedUmkmId && product.umkmId !== selectedUmkmId) {
        return false;
      }
      if (q) {
        const umkm = umkmById.get(product.umkmId);
        const haystack = [
          product.name,
          product.shortDescription,
          umkm?.name ?? "",
          umkm?.ownerName ?? "",
          umkm?.hamlet ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [
    activeProducts,
    searchQuery,
    selectedCategory,
    selectedStock,
    selectedUmkmId,
    umkmById,
  ]);

  const filteredUmkm = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return umkmList.filter((umkm) => {
      if (selectedCategory !== "semua" && umkm.categorySlug !== selectedCategory) {
        return false;
      }
      if (selectedStock !== "semua") {
        const hasMatchingStock = activeProducts.some(
          (p) => p.umkmId === umkm.id && p.stockStatus === selectedStock
        );
        if (!hasMatchingStock) return false;
      }
      if (q) {
        const haystack = [
          umkm.name,
          umkm.ownerName,
          umkm.hamlet,
          umkm.shortBio,
          ...umkm.tags,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [umkmList, activeProducts, searchQuery, selectedCategory, selectedStock]);

  const selectedUmkmObj = selectedUmkmId ? umkmById.get(selectedUmkmId) : undefined;

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "semua" ||
    selectedStock !== "semua" ||
    selectedUmkmId !== null;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("semua");
    setSelectedStock("semua");
    setSelectedUmkmId(null);
  };

  const handleSelectUmkmProducts = (umkmId: string) => {
    setSelectedUmkmId(umkmId);
    setViewMode("produk");
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Page Header */}
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
          Sentra Ekonomi Lokal
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-forest-deep sm:text-4xl">
          Direktori UMKM Desa Galumpit
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Temukan produk unggulan dan pelaku usaha lokal lintas dusun. Gunakan
          pencarian, filter kategori, serta status stok untuk mempermudah pilihan Anda.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <div className="mt-8 rounded-3xl border border-line bg-surface p-4 shadow-earth sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama produk, UMKM, pemilik, atau dusun..."
              aria-label="Cari produk atau UMKM"
              className="w-full rounded-full border border-line bg-canvas py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-muted/75 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest-deep"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="inline-flex self-start rounded-full border border-line bg-sand/70 p-1">
            <button
              type="button"
              onClick={() => setViewMode("produk")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "produk"
                  ? "bg-forest text-canvas shadow-sm"
                  : "text-muted hover:text-forest-deep"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Produk ({filteredProducts.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("umkm")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "umkm"
                  ? "bg-forest text-canvas shadow-sm"
                  : "text-muted hover:text-forest-deep"
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              Pelaku UMKM ({filteredUmkm.length})
            </button>
          </div>
        </div>

        {/* Category & Stock Filter Rows */}
        <div className="mt-5 flex flex-col gap-4 border-t border-line/70 pt-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-muted">Kategori:</span>
            <button
              type="button"
              onClick={() => setSelectedCategory("semua")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === "semua"
                  ? "bg-forest-deep text-canvas"
                  : "border border-line bg-canvas text-ink hover:border-forest/30 hover:bg-sand/60"
              }`}
            >
              Semua
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.slug)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === category.slug
                    ? "bg-forest-deep text-canvas"
                    : "border border-line bg-canvas text-ink hover:border-forest/30 hover:bg-sand/60"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Stock Status */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-muted">Stok:</span>
            {STOCK_FILTERS.map((item) => {
              const active = selectedStock === item.value;
              const dotClass =
                item.value === "semua"
                  ? "bg-gold"
                  : STOCK_STATUS_META[item.value].dotClass;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSelectedStock(item.value)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-gold-soft text-gold-deep ring-1 ring-gold/60"
                      : "border border-line bg-canvas text-muted hover:text-forest-deep"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active UMKM Filter Chip + Reset */}
        {(selectedUmkmObj || hasActiveFilters) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {selectedUmkmObj && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-3 py-1 text-xs font-semibold text-forest-deep">
                  UMKM: {selectedUmkmObj.name}
                  <button
                    type="button"
                    onClick={() => setSelectedUmkmId(null)}
                    aria-label="Hapus filter UMKM"
                    className="rounded-full p-0.5 hover:bg-forest/10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              <span className="text-xs text-muted">
                Menampilkan{" "}
                <strong className="text-forest-deep">
                  {viewMode === "produk"
                    ? `${filteredProducts.length} produk`
                    : `${filteredUmkm.length} UMKM`}
                </strong>
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-gold-deep"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filter
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results Grid */}
      <div className="mt-8">
        {viewMode === "produk" ? (
          filteredProducts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  umkm={umkmById.get(product.umkmId)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
              <p className="font-serif text-xl font-semibold text-forest-deep">
                Belum ada produk yang cocok
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Coba ubah kata kunci pencarian, kategori, atau filter status stok
                untuk melihat pilihan lainnya.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-forest-deep"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Tampilkan Semua Produk
              </button>
            </div>
          )
        ) : filteredUmkm.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredUmkm.map((umkm) => (
              <UmkmCard
                key={umkm.id}
                umkm={umkm}
                productCount={productCountByUmkm.get(umkm.id) ?? 0}
                onSelectUmkm={handleSelectUmkmProducts}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
            <p className="font-serif text-xl font-semibold text-forest-deep">
              Pelaku UMKM tidak ditemukan
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Tidak ada UMKM yang sesuai dengan kombinasi filter saat ini.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-forest-deep"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tampilkan Semua UMKM
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
