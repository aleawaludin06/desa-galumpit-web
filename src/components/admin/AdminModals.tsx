"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import type { Category, CategorySlug, Product, StockStatus, Umkm } from "@/types";
import { slugify } from "@/lib/format";
import { uploadProductImage } from "@/lib/repository";
import { formatDisplayPhone, normalizeWhatsappNumber } from "@/lib/whatsapp";

interface ProductModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (product: Product, isEditing: boolean) => Promise<void> | void;
  umkmList: Umkm[];
  categories: Category[];
  editingProduct?: Product | null;
  canUploadToSupabase: boolean;
}

const IMAGE_PRESETS = [
  { label: "Gula Aren", value: "/images/produk-gula-aren.jpg" },
  { label: "Anyaman Bambu", value: "/images/produk-anyaman-bambu.jpg" },
  { label: "Kopi Sangrai", value: "/images/produk-kopi-desa.jpg" },
  { label: "Keripik Pisang", value: "/images/produk-keripik-pisang.jpg" },
  { label: "Beras Organik", value: "/images/produk-beras-organik.jpg" },
  { label: "Kain Ecoprint", value: "/images/produk-batik-ecoprint.jpg" },
];

export function ProductModal({
  open,
  onClose,
  onSave,
  umkmList,
  categories,
  editingProduct,
  canUploadToSupabase,
}: ProductModalProps) {
  const [name, setName] = useState("");
  const [umkmId, setUmkmId] = useState(umkmList[0]?.id ?? "");
  const [categorySlug, setCategorySlug] = useState<CategorySlug>("kuliner");
  const [price, setPrice] = useState("25000");
  const [unit, setUnit] = useState("pcs");
  const [stockStatus, setStockStatus] = useState<StockStatus>("ada");
  const [minOrder, setMinOrder] = useState("1");
  const [shortDescription, setShortDescription] = useState("");
  const [image, setImage] = useState(IMAGE_PRESETS[0].value);
  const [featured, setFeatured] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setUploadNote(null);
    setFormError(null);

    if (editingProduct) {
      setName(editingProduct.name);
      setUmkmId(editingProduct.umkmId);
      setCategorySlug(editingProduct.categorySlug);
      setPrice(String(editingProduct.price));
      setUnit(editingProduct.unit);
      setStockStatus(editingProduct.stockStatus);
      setMinOrder(String(editingProduct.minOrder));
      setShortDescription(editingProduct.shortDescription);
      setImage(editingProduct.images[0] ?? IMAGE_PRESETS[0].value);
      setFeatured(editingProduct.featured);
    } else {
      setName("");
      setUmkmId(umkmList[0]?.id ?? "");
      setCategorySlug(categories[0]?.slug ?? "kuliner");
      setPrice("25000");
      setUnit("pak");
      setStockStatus("ada");
      setMinOrder("1");
      setShortDescription("");
      setImage(IMAGE_PRESETS[0].value);
      setFeatured(false);
    }
  }, [open, editingProduct, umkmList, categories]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setUploadNote(null);

    if (!canUploadToSupabase) {
      const localUrl = URL.createObjectURL(file);
      setImage(localUrl);
      setUploadNote(
        "Pratinjau foto lokal aktif. Login admin Supabase untuk upload permanen ke Storage."
      );
      return;
    }

    setUploading(true);
    try {
      const publicUrl = await uploadProductImage(file, "products");
      setImage(publicUrl);
      setUploadNote("Foto berhasil diunggah ke Supabase Storage (bucket product-images).");
    } catch (err) {
      setFormError(
        err instanceof Error
          ? `Gagal unggah foto: ${err.message}`
          : "Gagal mengunggah foto ke Supabase Storage."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !umkmId) return;

    setFormError(null);
    setSaving(true);

    const numericPrice = Math.max(0, parseInt(price, 10) || 0);
    const numericMinOrder = Math.max(1, parseInt(minOrder, 10) || 1);
    const today = new Date().toISOString().slice(0, 10);

    const payload: Product = editingProduct
      ? {
          ...editingProduct,
          name: name.trim(),
          slug: slugify(name) || editingProduct.slug,
          umkmId,
          categorySlug,
          price: numericPrice,
          unit: unit.trim() || "pcs",
          stockStatus,
          minOrder: numericMinOrder,
          shortDescription:
            shortDescription.trim() || "Produk unggulan buatan warga Desa Galumpit.",
          description:
            editingProduct.description ||
            shortDescription.trim() ||
            "Produk unggulan buatan warga Desa Galumpit.",
          featured,
          images: [image, ...editingProduct.images.filter((i) => i !== image)],
          updatedAt: today,
        }
      : {
          id: `prod-${Date.now()}`,
          slug: `${slugify(name) || "produk-baru"}-${Date.now().toString().slice(-4)}`,
          umkmId,
          name: name.trim(),
          categorySlug,
          price: numericPrice,
          unit: unit.trim() || "pcs",
          stockStatus,
          minOrder: numericMinOrder,
          featured,
          active: true,
          shortDescription:
            shortDescription.trim() || "Produk unggulan buatan warga Desa Galumpit.",
          description:
            shortDescription.trim() ||
            "Produk pilihan karya pelaku UMKM Desa Galumpit. Hubungi pemilik usaha melalui WhatsApp untuk informasi ketersediaan dan pemesanan.",
          highlights: ["Produk asli UMKM Desa Galumpit", "Pemesanan langsung via WhatsApp"],
          images: [image],
          waClicksMonth: 0,
          updatedAt: today,
        };

    try {
      await onSave(payload, Boolean(editingProduct));
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan produk."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface p-6 shadow-earth-lg">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <h2
              id="product-modal-title"
              className="font-serif text-xl font-semibold text-forest-deep"
            >
              {editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
            </h2>
            <p className="text-xs text-muted">
              {canUploadToSupabase
                ? "Tersimpan langsung ke database Supabase & Storage."
                : "Mode pratinjau lokal — login admin untuk menyimpan ke Supabase."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted hover:bg-sand hover:text-forest-deep"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted">Nama Produk *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Keripik Singkong Balado"
              className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted">UMKM Pemilik *</label>
              <select
                value={umkmId}
                onChange={(e) => setUmkmId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              >
                {umkmList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted">Kategori</label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value as CategorySlug)}
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-muted">Harga (Rp) *</label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted">Satuan</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="pak / pcs"
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted">Status Stok</label>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              >
                <option value="ada">Ada</option>
                <option value="po">PO</option>
                <option value="habis">Habis</option>
              </select>
            </div>
          </div>

          {/* Foto Produk: Upload Storage + Preset */}
          <div className="rounded-2xl border border-line bg-canvas p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-sand">
                <Image
                  src={image}
                  alt="Pratinjau foto produk"
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>

              <div className="flex-1 space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-forest/25 bg-surface px-3.5 py-1.5 text-xs font-semibold text-forest-deep transition-colors hover:bg-forest-soft">
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Mengunggah...
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-3.5 w-3.5" />
                      Upload Foto Produk
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={uploading}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-muted">atau preset:</span>
                  <select
                    value={IMAGE_PRESETS.some((p) => p.value === image) ? image : ""}
                    onChange={(e) => {
                      if (e.target.value) setImage(e.target.value);
                    }}
                    className="flex-1 rounded-lg border border-line bg-surface px-2 py-1 text-xs focus:border-forest focus:outline-none"
                  >
                    <option value="">-- Foto kustom / upload --</option>
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[10.5px] text-muted">
                  Maks. 5 MB (JPG, PNG, WebP, GIF).
                </p>
              </div>
            </div>
            {uploadNote && (
              <p className="mt-2 text-[11px] font-medium text-emerald-800">
                {uploadNote}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted">Minimal Order</label>
              <input
                type="number"
                min={1}
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              />
            </div>
            <label className="flex items-center gap-2.5 self-end pb-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-line text-forest focus:ring-forest"
              />
              Produk unggulan Beranda
            </label>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted">Deskripsi Singkat</label>
            <textarea
              rows={3}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Ringkasan keunggulan produk..."
              className="mt-1 w-full resize-none rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
            />
          </div>

          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line bg-canvas px-5 py-2 text-xs font-semibold text-muted hover:bg-sand hover:text-forest-deep"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-forest-deep disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingProduct ? "Simpan Perubahan" : "Simpan Produk"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface UmkmModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (umkm: Umkm, isEditing: boolean) => Promise<void> | void;
  categories: Category[];
  editingUmkm?: Umkm | null;
  canUploadToSupabase: boolean;
}

export function UmkmModal({
  open,
  onClose,
  onSave,
  categories,
  editingUmkm,
  canUploadToSupabase,
}: UmkmModalProps) {
  const [name, setName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [categorySlug, setCategorySlug] = useState<CategorySlug>("kuliner");
  const [hamlet, setHamlet] = useState("Dusun 01 — Krajan");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [coverImage, setCoverImage] = useState("/images/produk-gula-aren.jpg");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    setUploadNote(null);

    if (editingUmkm) {
      setName(editingUmkm.name);
      setOwnerName(editingUmkm.ownerName);
      setCategorySlug(editingUmkm.categorySlug);
      setHamlet(editingUmkm.hamlet);
      setWhatsappNumber(editingUmkm.whatsappNumber);
      setShortBio(editingUmkm.shortBio);
      setCoverImage(editingUmkm.coverImage);
    } else {
      setName("");
      setOwnerName("");
      setCategorySlug(categories[0]?.slug ?? "kuliner");
      setHamlet("Dusun 01 — Krajan");
      setWhatsappNumber("");
      setShortBio("");
      setCoverImage("/images/produk-gula-aren.jpg");
    }
  }, [open, editingUmkm, categories]);

  if (!open) return null;

  const normalizedPreview = normalizeWhatsappNumber(whatsappNumber);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadNote(null);

    if (!canUploadToSupabase) {
      setCoverImage(URL.createObjectURL(file));
      setUploadNote("Pratinjau lokal aktif. Login Supabase untuk upload permanen.");
      return;
    }

    setUploading(true);
    try {
      const publicUrl = await uploadProductImage(file, "umkm");
      setCoverImage(publicUrl);
      setUploadNote("Foto sampul UMKM berhasil diunggah ke Supabase Storage.");
    } catch (err) {
      setFormError(
        err instanceof Error ? `Gagal unggah foto: ${err.message}` : "Gagal unggah foto."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !ownerName.trim()) return;

    setFormError(null);
    setSaving(true);
    const today = new Date().toISOString().slice(0, 10);

    const payload: Umkm = editingUmkm
      ? {
          ...editingUmkm,
          name: name.trim(),
          ownerName: ownerName.trim(),
          categorySlug,
          hamlet,
          whatsappNumber: normalizedPreview || whatsappNumber.trim() || "081200000000",
          shortBio: shortBio.trim() || editingUmkm.shortBio,
          description: shortBio.trim() || editingUmkm.description,
          coverImage,
        }
      : {
          id: `umkm-${Date.now()}`,
          slug: `${slugify(name) || "umkm-baru"}-${Date.now().toString().slice(-4)}`,
          name: name.trim(),
          ownerName: ownerName.trim(),
          categorySlug,
          hamlet,
          address: `${hamlet}, Desa Galumpit`,
          whatsappNumber: normalizedPreview || whatsappNumber.trim() || "081200000000",
          operatingHours: "Senin–Sabtu, 08.00–16.00 WIB",
          establishedYear: new Date().getFullYear(),
          verified: true,
          featured: false,
          shortBio: shortBio.trim() || "Pelaku usaha lokal binaan Desa Galumpit.",
          description: shortBio.trim() || "Pelaku usaha lokal binaan Desa Galumpit.",
          coverImage,
          tags: ["UMKM Baru", "Lokal"],
          waClicksMonth: 0,
          createdAt: today,
        };

    try {
      await onSave(payload, Boolean(editingUmkm));
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan data UMKM.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="umkm-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface p-6 shadow-earth-lg">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <h2
              id="umkm-modal-title"
              className="font-serif text-xl font-semibold text-forest-deep"
            >
              {editingUmkm ? "Edit Data UMKM" : "Tambah UMKM Baru"}
            </h2>
            <p className="text-xs text-muted">
              {canUploadToSupabase
                ? "Perubahan langsung disimpan ke tabel `umkm` Supabase."
                : "Mode pratinjau lokal — login admin untuk menyimpan ke Supabase."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted hover:bg-sand hover:text-forest-deep"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted">Nama Usaha / UMKM *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Dapur Kue Bu Yanti"
              className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted">Nama Pemilik *</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Contoh: Ibu Yanti"
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted">Kategori</label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value as CategorySlug)}
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted">Dusun</label>
              <select
                value={hamlet}
                onChange={(e) => setHamlet(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              >
                <option value="Dusun 01 — Krajan">Dusun 01 — Krajan</option>
                <option value="Dusun 02 — Sukamaju">Dusun 02 — Sukamaju</option>
                <option value="Dusun 03 — Cibogo">Dusun 03 — Cibogo</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted">Nomor WhatsApp *</label>
              <input
                type="tel"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="0812-3456-7890"
                className="mt-1 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
              />
              {whatsappNumber && (
                <p className="mt-1 text-[11px] text-sage">
                  {normalizedPreview
                    ? `Format aman: ${formatDisplayPhone(normalizedPreview)}`
                    : "Masukkan minimal 9 digit nomor aktif."}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-line bg-canvas p-3">
            <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-sand">
              <Image
                src={coverImage}
                alt="Sampul UMKM"
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-forest/25 bg-surface px-3 py-1.5 text-xs font-semibold text-forest-deep hover:bg-forest-soft">
                {uploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Mengunggah...
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-3.5 w-3.5" />
                    Upload Foto Sampul
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={uploading}
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </label>
              {uploadNote && (
                <p className="mt-1 text-[11px] text-emerald-800">{uploadNote}</p>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted">Profil Singkat</label>
            <textarea
              rows={3}
              value={shortBio}
              onChange={(e) => setShortBio(e.target.value)}
              placeholder="Deskripsikan produk atau layanan utama UMKM..."
              className="mt-1 w-full resize-none rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
            />
          </div>

          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line bg-canvas px-5 py-2 text-xs font-semibold text-muted hover:bg-sand hover:text-forest-deep"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-forest-deep disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingUmkm ? "Simpan Perubahan" : "Daftarkan UMKM"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
