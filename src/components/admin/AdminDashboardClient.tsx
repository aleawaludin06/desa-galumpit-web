"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Database,
  FileText,
  LayoutDashboard,
  Loader2,
  Menu,
  MessageCircle,
  MousePointerClick,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Store,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import type { Category, Product, Umkm, WhatsappSettings } from "@/types";
import {
  CATEGORIES,
  DEFAULT_WA_SETTINGS,
  INITIAL_PRODUCTS,
  INITIAL_UMKM,
  VILLAGE_PROFILE,
} from "@/data/mock";
import {
  CATEGORY_LABELS,
  formatNumberId,
  formatRupiah,
} from "@/lib/format";
import {
  deleteProductRecord,
  deleteUmkmRecord,
  fetchCategories,
  fetchProducts,
  fetchUmkmList,
  fetchVillageProfile,
  fetchWaSettings,
  updateVillageProfileRecord,
  updateWaSettingsRecord,
  upsertProductRecord,
  upsertUmkmRecord,
} from "@/lib/repository";
import { getBackendModeLabel, isSupabaseConfigured } from "@/lib/supabase";
import {
  buildProductOrderMessage,
  buildWhatsAppLink,
  formatDisplayPhone,
} from "@/lib/whatsapp";
import { BrandMark } from "@/components/ui/BrandMark";
import { CategoryPill, StockBadge } from "@/components/ui/Badge";
import { useAdminAuth } from "@/components/admin/AuthGuard";
import { ProductModal, UmkmModal } from "@/components/admin/AdminModals";

type AdminSection =
  | "ringkasan"
  | "umkm"
  | "produk"
  | "kategori"
  | "profil"
  | "pengaturan-wa";

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
  { id: "umkm", label: "UMKM", icon: Store },
  { id: "produk", label: "Produk", icon: Package },
  { id: "kategori", label: "Kategori", icon: Tag },
  { id: "profil", label: "Profil Desa", icon: FileText },
  { id: "pengaturan-wa", label: "Pengaturan WA", icon: Settings },
];

export function AdminDashboardClient() {
  const { isAuthenticated } = useAdminAuth();

  const [activeSection, setActiveSection] = useState<AdminSection>("ringkasan");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [umkmList, setUmkmList] = useState<Umkm[]>(INITIAL_UMKM);
  const [waSettings, setWaSettings] = useState<WhatsappSettings>(DEFAULT_WA_SETTINGS);
  const [villageVision, setVillageVision] = useState(VILLAGE_PROFILE.vision);
  const [villageAddress, setVillageAddress] = useState(VILLAGE_PROFILE.officeAddress);
  const [villageHours, setVillageHours] = useState(VILLAGE_PROFILE.officeHours);

  const [dataSource, setDataSource] = useState<"supabase" | "mock">("mock");
  const [loadingData, setLoadingData] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [productSearch, setProductSearch] = useState("");
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [umkmModalOpen, setUmkmModalOpen] = useState(false);
  const [editingUmkm, setEditingUmkm] = useState<Umkm | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteUmkmId, setConfirmDeleteUmkmId] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingWa, setSavingWa] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const canPersistToSupabase = isSupabaseConfigured && isAuthenticated;

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const loadAllData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setDataSource("mock");
      return;
    }

    setLoadingData(true);
    setSyncError(null);
    try {
      const [catRes, umkmRes, prodRes, profileRes, waRes] = await Promise.all([
        fetchCategories(),
        fetchUmkmList(),
        fetchProducts({ includeInactive: true }),
        fetchVillageProfile(),
        fetchWaSettings(),
      ]);

      setCategories(catRes.data);
      setUmkmList(umkmRes.data);
      setProducts(prodRes.data);
      setVillageVision(profileRes.data.vision);
      setVillageAddress(profileRes.data.officeAddress);
      setVillageHours(profileRes.data.officeHours);
      setWaSettings(waRes.data);

      const usingLive =
        prodRes.source === "supabase" || umkmRes.source === "supabase";
      setDataSource(usingLive ? "supabase" : "mock");

      const firstError =
        prodRes.error || umkmRes.error || catRes.error || profileRes.error || waRes.error;
      if (firstError) {
        setSyncError(
          `Fallback ke data mock lokal karena: ${firstError} (pastikan SQL di docs/supabase_schema.sql sudah dijalankan).`
        );
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData, isAuthenticated]);

  const umkmById = useMemo(
    () => new Map(umkmList.map((u) => [u.id, u])),
    [umkmList]
  );

  const activeProductsCount = useMemo(
    () => products.filter((p) => p.active).length,
    [products]
  );

  const readyProductsCount = useMemo(
    () => products.filter((p) => p.active && p.stockStatus === "ada").length,
    [products]
  );

  const totalWaClicksMonth = useMemo(
    () => products.reduce((sum, p) => sum + p.waClicksMonth, 0),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return [...products]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .filter((p) => {
        if (!q) return true;
        const umkmName = umkmById.get(p.umkmId)?.name ?? "";
        return (
          p.name.toLowerCase().includes(q) ||
          umkmName.toLowerCase().includes(q) ||
          (CATEGORY_LABELS[p.categorySlug] ?? p.categorySlug)
            .toLowerCase()
            .includes(q)
        );
      });
  }, [products, productSearch, umkmById]);

  const handleSaveProduct = async (saved: Product, isEditing: boolean) => {
    if (canPersistToSupabase) {
      const persisted = await upsertProductRecord(saved, isEditing);
      setProducts((prev) => {
        const exists = prev.some((item) => item.id === persisted.id);
        return exists
          ? prev.map((item) => (item.id === persisted.id ? persisted : item))
          : [persisted, ...prev];
      });
      triggerToast(
        isEditing
          ? `Produk "${persisted.name}" diperbarui di Supabase.`
          : `Produk "${persisted.name}" disimpan ke Supabase.`
      );
      setDataSource("supabase");
    } else {
      setProducts((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
      });
      triggerToast(
        isEditing
          ? `Produk "${saved.name}" diperbarui (pratinjau lokal).`
          : `Produk "${saved.name}" ditambahkan (pratinjau lokal).`
      );
    }
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (canPersistToSupabase) {
      try {
        await deleteProductRecord(productId);
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        setConfirmDeleteId(null);
        triggerToast(`Produk "${target?.name ?? ""}" dihapus dari Supabase.`);
      } catch (err) {
        triggerToast(
          err instanceof Error
            ? `Gagal menghapus: ${err.message}`
            : "Gagal menghapus produk di Supabase."
        );
      }
      return;
    }

    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setConfirmDeleteId(null);
    if (target) {
      triggerToast(`Produk "${target.name}" dihapus (pratinjau lokal).`);
    }
  };

  const handleSaveUmkm = async (saved: Umkm, isEditing: boolean) => {
    if (canPersistToSupabase) {
      const persisted = await upsertUmkmRecord(saved, isEditing);
      setUmkmList((prev) => {
        const exists = prev.some((item) => item.id === persisted.id);
        return exists
          ? prev.map((item) => (item.id === persisted.id ? persisted : item))
          : [persisted, ...prev];
      });
      triggerToast(
        isEditing
          ? `UMKM "${persisted.name}" diperbarui di Supabase.`
          : `UMKM "${persisted.name}" didaftarkan ke Supabase.`
      );
      setDataSource("supabase");
    } else {
      setUmkmList((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
      });
      triggerToast(
        isEditing
          ? `UMKM "${saved.name}" diperbarui (pratinjau lokal).`
          : `UMKM "${saved.name}" ditambahkan (pratinjau lokal).`
      );
    }
    setEditingUmkm(null);
  };

  const handleDeleteUmkm = async (umkmId: string) => {
    const target = umkmList.find((u) => u.id === umkmId);
    if (canPersistToSupabase) {
      try {
        await deleteUmkmRecord(umkmId);
        setUmkmList((prev) => prev.filter((u) => u.id !== umkmId));
        setProducts((prev) => prev.filter((p) => p.umkmId !== umkmId));
        setConfirmDeleteUmkmId(null);
        triggerToast(`UMKM "${target?.name ?? ""}" dihapus dari Supabase.`);
      } catch (err) {
        triggerToast(
          err instanceof Error ? `Gagal menghapus: ${err.message}` : "Gagal menghapus UMKM."
        );
      }
      return;
    }

    setUmkmList((prev) => prev.filter((u) => u.id !== umkmId));
    setProducts((prev) => prev.filter((p) => p.umkmId !== umkmId));
    setConfirmDeleteUmkmId(null);
    if (target) {
      triggerToast(`UMKM "${target.name}" dihapus (pratinjau lokal).`);
    }
  };

  const handleSaveVillageProfile = async () => {
    if (!canPersistToSupabase) {
      triggerToast("Draf profil desa disimpan sementara (login untuk menyimpan ke Supabase).");
      return;
    }

    setSavingProfile(true);
    try {
      await updateVillageProfileRecord({
        vision: villageVision,
        officeAddress: villageAddress,
        officeHours: villageHours,
      });
      triggerToast("Profil desa berhasil disimpan ke Supabase.");
    } catch (err) {
      triggerToast(
        err instanceof Error ? `Gagal menyimpan profil: ${err.message}` : "Gagal menyimpan profil."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveWaSettings = async () => {
    if (!canPersistToSupabase) {
      triggerToast("Pengaturan WA disimpan sementara (login untuk menyimpan ke Supabase).");
      return;
    }

    setSavingWa(true);
    try {
      await updateWaSettingsRecord(waSettings);
      triggerToast("Pengaturan WA berhasil disimpan ke Supabase.");
    } catch (err) {
      triggerToast(
        err instanceof Error ? `Gagal menyimpan pengaturan WA: ${err.message}` : "Gagal menyimpan."
      );
    } finally {
      setSavingWa(false);
    }
  };

  const waPreviewMessage = useMemo(
    () =>
      buildProductOrderMessage({
        umkmName: "Pawon Aren Galumpit",
        productName: "Gula Aren Cetak Asli",
        quantity: 2,
        unit: "pak 500 g",
        unitPrice: 28000,
        buyerName: "Siti Aminah",
        buyerNote: "Mohon dibungkus rapi untuk oleh-oleh.",
        greetingHeader: waSettings.greetingHeader,
        closingFooter: waSettings.closingFooter,
      }),
    [waSettings.greetingHeader, waSettings.closingFooter]
  );

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="border-b border-canvas/10 px-5 py-5">
        <BrandMark inverted subtitle="Dashboard Admin Desa" />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Menu Admin">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-gold/20 text-gold"
                  : "text-canvas/75 hover:bg-canvas/10 hover:text-canvas"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-canvas/10 p-4">
        <div className="rounded-2xl bg-canvas/8 p-3.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-gold">
            <Database className="h-3.5 w-3.5" />
            <span>Status Backend</span>
          </div>
          <p className="mt-1 text-canvas/85">
            {dataSource === "supabase" ? "Data Live Supabase" : getBackendModeLabel()}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-canvas/55">
            {canPersistToSupabase
              ? "Mode tulis aktif (authenticated)."
              : isSupabaseConfigured
                ? "Mode baca/pratinjau (belum login)."
                : "Isi .env.local untuk mengaktifkan database."}
          </p>
        </div>

        <Link
          href="/"
          className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-canvas/15 px-3 py-2 text-xs font-semibold text-canvas/85 transition-colors hover:bg-canvas/10 hover:text-canvas"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Lihat Situs Publik
        </Link>
      </div>
    </div>
  );

  const renderProductTable = (limitRows?: number) => {
    const rows = limitRows ? filteredProducts.slice(0, limitRows) : filteredProducts;

    return (
      <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-earth">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold text-forest-deep">
              {limitRows ? "Daftar Produk Terbaru" : "Kelola Seluruh Produk"}
            </h2>
            <p className="text-xs text-muted">
              Menampilkan {rows.length} dari {products.length} produk tercatat.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Cari produk atau UMKM..."
              className="w-full rounded-full border border-line bg-canvas py-1.5 pl-9 pr-3 text-xs focus:border-forest focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-sand/55 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-5 py-3">Produk</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">UMKM</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3 text-right">Klik WA</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {rows.length > 0 ? (
                rows.map((product) => {
                  const umkm = umkmById.get(product.umkmId);
                  const isConfirming = confirmDeleteId === product.id;
                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-canvas/75"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-line bg-sand">
                            <Image
                              src={product.images[0] ?? "/images/hero-galumpit.jpg"}
                              alt={product.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/produk/${product.slug}`}
                              className="block truncate font-semibold text-forest-deep hover:underline"
                            >
                              {product.name}
                            </Link>
                            <p className="text-[11px] text-muted">
                              Update: {product.updatedAt}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <CategoryPill
                          label={CATEGORY_LABELS[product.categorySlug] ?? product.categorySlug}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-ink">
                        {umkm?.name ?? "-"}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-forest-deep whitespace-nowrap">
                        {formatRupiah(product.price)}
                        <span className="block font-normal text-muted">
                          / {product.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StockBadge status={product.stockStatus} compact />
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs font-semibold text-sage">
                        {formatNumberId(product.waClicksMonth)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                              >
                                Ya, Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-line bg-canvas px-2 py-1 text-[11px] font-medium text-muted hover:text-forest-deep"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setProductModalOpen(true);
                                }}
                                aria-label={`Edit ${product.name}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-forest-deep transition-colors hover:border-forest/30 hover:bg-forest-soft"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                aria-label={`Hapus ${product.name}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:border-red-200 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-muted">
                    Tidak ada produk yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-37px)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-forest-deep text-canvas lg:block">
        <div className="sticky top-0 h-[calc(100vh-37px)]">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-forest-deep/50 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 bg-forest-deep text-canvas shadow-xl">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Tutup sidebar"
              className="absolute right-3 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-canvas/80 hover:bg-canvas/10"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-line bg-surface/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Buka menu sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-canvas text-forest-deep lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="font-serif text-xl font-semibold text-forest-deep">
                  {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label ?? "Ringkasan"}
                </h1>
                <p className="text-xs text-muted">
                  Portal Sentra UMKM &amp; Profil Desa Galumpit
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isSupabaseConfigured && (
                <button
                  type="button"
                  onClick={loadAllData}
                  disabled={loadingData}
                  aria-label="Muat ulang data dari Supabase"
                  className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border border-line bg-canvas text-forest-deep transition-colors hover:bg-sand disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingUmkm(null);
                  setUmkmModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/25 bg-surface px-4 py-2 text-xs font-semibold text-forest-deep transition-colors hover:bg-forest-soft"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah UMKM
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-canvas shadow-sm transition-colors hover:bg-forest-deep"
              >
                <Plus className="h-3.5 w-3.5 text-gold" />
                Tambah Produk
              </button>
            </div>
          </div>
        </header>

        {/* Body Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {syncError && (
            <div className="mb-5 rounded-2xl border border-gold/45 bg-gold-soft/80 px-4 py-3 text-xs leading-relaxed text-gold-deep">
              {syncError}
            </div>
          )}

          {activeSection === "ringkasan" && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-3xl border border-line bg-surface p-5 shadow-earth">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Produk Aktif
                      </p>
                      <p className="mt-2 font-serif text-3xl font-semibold text-forest-deep">
                        {formatNumberId(activeProductsCount)}
                      </p>
                      <p className="mt-1 text-xs text-sage">
                        {readyProductsCount} produk berstatus siap kirim (Ada)
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-soft text-forest">
                      <Package className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-line bg-surface p-5 shadow-earth">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        UMKM Terdaftar
                      </p>
                      <p className="mt-2 font-serif text-3xl font-semibold text-forest-deep">
                        {formatNumberId(umkmList.length)}
                      </p>
                      <p className="mt-1 text-xs text-sage">
                        Tersebar di {VILLAGE_PROFILE.hamlets.length} dusun binaan
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-deep">
                      <Store className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-line bg-surface p-5 shadow-earth sm:col-span-2 xl:col-span-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Klik WA Bulan Ini
                      </p>
                      <p className="mt-2 font-serif text-3xl font-semibold text-forest-deep">
                        {formatNumberId(totalWaClicksMonth)}
                      </p>
                      <p className="mt-1 text-xs text-sage">
                        Sumber: {dataSource === "supabase" ? "Supabase live" : "data mock lokal"}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <MousePointerClick className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabel Daftar Produk Terbaru */}
              {renderProductTable(7)}
            </div>
          )}

          {activeSection === "produk" && renderProductTable()}

          {activeSection === "umkm" && (
            <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-earth">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-forest-deep">
                    Daftar Pelaku UMKM ({umkmList.length})
                  </h2>
                  <p className="text-xs text-muted">
                    Seluruh usaha warga yang tampil pada direktori publik.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUmkm(null);
                    setUmkmModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-canvas"
                >
                  <Plus className="h-3.5 w-3.5 text-gold" />
                  Tambah UMKM
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-sand/55 text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <th className="px-5 py-3">Nama UMKM</th>
                      <th className="px-4 py-3">Pemilik</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Dusun</th>
                      <th className="px-4 py-3">Nomor WA</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70">
                    {umkmList.map((u) => {
                      const waUrl = buildWhatsAppLink(u.whatsappNumber);
                      const displayPhone = formatDisplayPhone(u.whatsappNumber);
                      const isConfirming = confirmDeleteUmkmId === u.id;

                      return (
                        <tr key={u.id} className="hover:bg-canvas/75">
                          <td className="px-5 py-3.5 font-semibold text-forest-deep">
                            {u.name}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-ink">{u.ownerName}</td>
                          <td className="px-4 py-3.5">
                            <CategoryPill
                              label={CATEGORY_LABELS[u.categorySlug] ?? u.categorySlug}
                            />
                          </td>
                          <td className="px-4 py-3.5 text-xs text-muted">{u.hamlet}</td>
                          <td className="px-4 py-3.5 font-mono text-xs text-ink">
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline-offset-2 transition-colors hover:text-emerald-800 hover:underline"
                              >
                                {displayPhone}
                              </a>
                            ) : (
                              <span>{displayPhone || "-"}</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-forest-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest-deep">
                              <BadgeCheck className="h-3.5 w-3.5 text-emerald-700" />
                              Terdata
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1.5">
                              {isConfirming ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUmkm(u.id)}
                                    className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                                  >
                                    Ya, Hapus
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteUmkmId(null)}
                                    className="rounded-lg border border-line bg-canvas px-2 py-1 text-[11px] font-medium text-muted"
                                  >
                                    Batal
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingUmkm(u);
                                      setUmkmModalOpen(true);
                                    }}
                                    aria-label={`Edit ${u.name}`}
                                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-forest-deep hover:bg-forest-soft"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteUmkmId(u.id)}
                                    aria-label={`Hapus ${u.name}`}
                                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Hapus
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === "kategori" && (
            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((category) => {
                const prodCount = products.filter(
                  (p) => p.categorySlug === category.slug
                ).length;
                const umkmCount = umkmList.filter(
                  (u) => u.categorySlug === category.slug
                ).length;

                return (
                  <div
                    key={category.id}
                    className="rounded-3xl border border-line bg-surface p-6 shadow-earth"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-serif text-xl font-semibold text-forest-deep">
                        {category.name}
                      </h2>
                      <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[11px] font-semibold text-gold-deep">
                        slug: {category.slug}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted">{category.description}</p>
                    <div className="mt-5 flex items-center gap-4 border-t border-line/70 pt-4 text-xs font-semibold text-forest-deep">
                      <span>{umkmCount} UMKM</span>
                      <span className="text-line">•</span>
                      <span>{prodCount} Produk</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeSection === "profil" && (
            <div className="max-w-3xl rounded-3xl border border-line bg-surface p-6 shadow-earth">
              <h2 className="font-serif text-xl font-semibold text-forest-deep">
                Pengaturan Ringkas Profil Desa
              </h2>
              <p className="mt-1 text-xs text-muted">
                {canPersistToSupabase
                  ? "Tersimpan langsung ke tabel `village_profile` di Supabase."
                  : "Login admin Supabase untuk menyimpan perubahan profil desa secara permanen."}
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted">Visi Desa</label>
                  <textarea
                    rows={3}
                    value={villageVision}
                    onChange={(e) => setVillageVision(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted">
                    Alamat Kantor Desa
                  </label>
                  <input
                    type="text"
                    value={villageAddress}
                    onChange={(e) => setVillageAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted">
                    Jam Pelayanan
                  </label>
                  <input
                    type="text"
                    value={villageHours}
                    onChange={(e) => setVillageHours(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={savingProfile}
                  onClick={handleSaveVillageProfile}
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-canvas hover:bg-forest-deep disabled:opacity-60"
                >
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin text-gold" />
                  ) : (
                    <Check className="h-4 w-4 text-gold" />
                  )}
                  Simpan Profil Desa
                </button>
              </div>
            </div>
          )}

          {activeSection === "pengaturan-wa" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-earth lg:col-span-7">
                <h2 className="font-serif text-xl font-semibold text-forest-deep">
                  Pengaturan Template WhatsApp
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Sesuaikan format sapaan &amp; penutup pesan otomatis saat pembeli menekan
                  tombol &ldquo;Pesan via WhatsApp&rdquo;.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-muted">
                      Nomor WA Admin Default
                    </label>
                    <input
                      type="tel"
                      value={waSettings.defaultAdminNumber}
                      onChange={(e) =>
                        setWaSettings((prev) => ({
                          ...prev,
                          defaultAdminNumber: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted">
                      Kalimat Pembuka
                    </label>
                    <textarea
                      rows={2}
                      value={waSettings.greetingHeader}
                      onChange={(e) =>
                        setWaSettings((prev) => ({
                          ...prev,
                          greetingHeader: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted">
                      Kalimat Penutup
                    </label>
                    <textarea
                      rows={2}
                      value={waSettings.closingFooter}
                      onChange={(e) =>
                        setWaSettings((prev) => ({
                          ...prev,
                          closingFooter: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingWa}
                    onClick={handleSaveWaSettings}
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-canvas hover:bg-forest-deep disabled:opacity-60"
                  >
                    {savingWa ? (
                      <Loader2 className="h-4 w-4 animate-spin text-gold" />
                    ) : (
                      <MessageCircle className="h-4 w-4 text-gold" />
                    )}
                    Simpan Pengaturan WA
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-line bg-sand/70 p-6 lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
                  Pratinjau Pesan Otomatis
                </p>
                <div className="mt-3 rounded-2xl border border-line bg-surface p-4 shadow-sm">
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink">
                    {waPreviewMessage}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <ProductModal
        open={productModalOpen}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        umkmList={umkmList}
        categories={categories}
        editingProduct={editingProduct}
        canUploadToSupabase={canPersistToSupabase}
      />

      <UmkmModal
        open={umkmModalOpen}
        onClose={() => {
          setUmkmModalOpen(false);
          setEditingUmkm(null);
        }}
        onSave={handleSaveUmkm}
        categories={categories}
        editingUmkm={editingUmkm}
        canUploadToSupabase={canPersistToSupabase}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-forest-deep px-5 py-3 text-xs font-semibold text-canvas shadow-earth-lg"
        >
          <Check className="h-4 w-4 text-gold" />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
