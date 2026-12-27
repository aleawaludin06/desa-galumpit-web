"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Product, Umkm, WhatsappSettings } from "@/types";
import { CATEGORY_LABELS, formatRupiah } from "@/lib/format";
import { logWaClick } from "@/lib/repository";
import {
  buildProductOrderMessage,
  buildWhatsappUrl,
  formatDisplayPhone,
} from "@/lib/whatsapp";
import { CategoryPill, StockBadge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/ui/ProductCard";

interface ProductDetailClientProps {
  product: Product;
  umkm: Umkm;
  relatedProducts: { product: Product; umkm?: Umkm }[];
  waSettings?: WhatsappSettings;
}

export function ProductDetailClient({
  product,
  umkm,
  relatedProducts,
  waSettings,
}: ProductDetailClientProps) {
  const gallery = product.images.length > 0 ? product.images : [umkm.coverImage];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(Math.max(1, product.minOrder));
  const [buyerName, setBuyerName] = useState("");
  const [buyerNote, setBuyerNote] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const subtotal = quantity * product.price;
  const isOutOfStock = product.stockStatus === "habis";

  const orderMessage = useMemo(() => {
    const includeLink = waSettings?.includeProductLink ?? true;
    const productUrl =
      includeLink && typeof window !== "undefined"
        ? `${window.location.origin}/produk/${product.slug}`
        : undefined;

    return buildProductOrderMessage({
      umkmName: umkm.name,
      productName: product.name,
      quantity,
      unit: product.unit,
      unitPrice: product.price,
      buyerName,
      buyerNote,
      productUrl,
      stockStatus: product.stockStatus,
      greetingHeader: waSettings?.greetingHeader,
      closingFooter: waSettings?.closingFooter,
    });
  }, [umkm.name, product, quantity, buyerName, buyerNote, waSettings]);

  const whatsappUrl = useMemo(
    () => buildWhatsappUrl(umkm.whatsappNumber, orderMessage),
    [umkm.whatsappNumber, orderMessage]
  );

  const inquiryUrl = useMemo(
    () =>
      buildWhatsappUrl(
        umkm.whatsappNumber,
        `Halo ${umkm.name}, saya tertarik dengan produk "${product.name}" di Portal UMKM Desa Galumpit. Kapan kira-kira stok tersedia kembali? Terima kasih.`
      ),
    [umkm.whatsappNumber, umkm.name, product.name]
  );

  const decrementQty = () => {
    setQuantity((prev) => Math.max(Math.max(1, product.minOrder), prev - 1));
  };

  const incrementQty = () => {
    setQuantity((prev) => Math.min(999, prev + 1));
  };

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted"
      >
        <Link href="/" className="hover:text-forest-deep">
          Beranda
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/umkm" className="hover:text-forest-deep">
          Direktori UMKM
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/umkm?kategori=${product.categorySlug}`}
          className="hover:text-forest-deep"
        >
          {CATEGORY_LABELS[product.categorySlug]}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-forest-deep">{product.name}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-line bg-sand shadow-earth">
            <Image
              src={gallery[activeImageIndex] ?? gallery[0]}
              alt={`${product.name} — foto ${activeImageIndex + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute left-4 top-4">
              <StockBadge status={product.stockStatus} />
            </div>
            {product.featured && (
              <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-forest-deep/85 px-3 py-1 text-[11px] font-semibold text-gold backdrop-blur-sm">
                <Sparkles className="h-3 w-3" />
                Produk Unggulan
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {gallery.map((imgSrc, idx) => {
                const selected = idx === activeImageIndex;
                return (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`Lihat foto ${idx + 1}`}
                    className={`relative aspect-square overflow-hidden rounded-2xl border-2 transition-all ${
                      selected
                        ? "border-forest shadow-sm ring-2 ring-forest/15"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgSrc}
                      alt={`Thumbnail ${idx + 1} ${product.name}`}
                      fill
                      sizes="100px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Product Description & Highlights (Desktop placement underneath gallery) */}
          <div className="mt-8 rounded-3xl border border-line bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-forest-deep">
              Deskripsi Produk
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/85 sm:text-base">
              {product.description}
            </p>

            {product.highlights.length > 0 && (
              <div className="mt-6 border-t border-line/70 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
                  Keunggulan Produk
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-ink/85">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-soft text-forest">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Panel + UMKM Info */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-earth sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryPill label={CATEGORY_LABELS[product.categorySlug]} />
              <StockBadge status={product.stockStatus} compact />
              {product.stockStatus === "po" && product.poEstimateDays && (
                <span className="text-xs font-medium text-gold-deep">
                  • Estimasi siap ±{product.poEstimateDays} hari
                </span>
              )}
            </div>

            <h1 className="mt-3 font-serif text-2xl font-semibold leading-tight text-forest-deep sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-2 text-sm text-muted">{product.shortDescription}</p>

            <div className="mt-5 flex items-baseline gap-2 border-y border-line/70 py-4">
              <span className="text-3xl font-bold tracking-tight text-forest-deep">
                {formatRupiah(product.price)}
              </span>
              <span className="text-sm text-muted">/ {product.unit}</span>
            </div>

            {/* Order Form */}
            <div className="mt-5 space-y-4">
              {/* Quantity */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="qty-input"
                    className="text-xs font-semibold uppercase tracking-wide text-muted"
                  >
                    Jumlah Pesanan
                  </label>
                  {product.minOrder > 1 && (
                    <span className="text-xs text-gold-deep">
                      Min. order {product.minOrder} {product.unit}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <div className="inline-flex items-center rounded-full border border-line bg-canvas p-1">
                    <button
                      type="button"
                      onClick={decrementQty}
                      disabled={isOutOfStock || quantity <= Math.max(1, product.minOrder)}
                      aria-label="Kurangi jumlah"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-forest-deep transition-colors hover:bg-sand disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      id="qty-input"
                      type="number"
                      min={Math.max(1, product.minOrder)}
                      max={999}
                      disabled={isOutOfStock}
                      value={quantity}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10);
                        if (!Number.isNaN(parsed)) {
                          setQuantity(
                            Math.max(Math.max(1, product.minOrder), Math.min(999, parsed))
                          );
                        }
                      }}
                      className="w-14 bg-transparent text-center text-sm font-bold text-forest-deep focus:outline-none disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={incrementQty}
                      disabled={isOutOfStock}
                      aria-label="Tambah jumlah"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-forest-deep transition-colors hover:bg-sand disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-medium text-muted">Estimasi Subtotal</p>
                    <p className="text-lg font-bold text-forest-deep">
                      {formatRupiah(subtotal)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Buyer Name */}
              <div>
                <label
                  htmlFor="buyer-name"
                  className="text-xs font-semibold uppercase tracking-wide text-muted"
                >
                  Nama Pembeli <span className="font-normal normal-case">(opsional)</span>
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  maxLength={80}
                  disabled={isOutOfStock}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 disabled:opacity-60"
                />
              </div>

              {/* Buyer Note */}
              <div>
                <label
                  htmlFor="buyer-note"
                  className="text-xs font-semibold uppercase tracking-wide text-muted"
                >
                  Catatan Pembeli{" "}
                  <span className="font-normal normal-case">(opsional)</span>
                </label>
                <textarea
                  id="buyer-note"
                  rows={3}
                  maxLength={300}
                  disabled={isOutOfStock}
                  value={buyerNote}
                  onChange={(e) => setBuyerNote(e.target.value)}
                  placeholder="Contoh: giling halus, varian original, atau diambil Sabtu pagi di balai desa."
                  className="mt-1.5 w-full resize-none rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 disabled:opacity-60"
                />
                <p className="mt-1 text-[11px] text-muted">
                  Teks otomatis dibersihkan dari karakter khusus agar draf pesan WhatsApp tetap rapi.
                </p>
              </div>

              {/* Primary WhatsApp Action */}
              {!isOutOfStock && whatsappUrl ? (
                <div className="space-y-2.5 pt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (waSettings?.autoTrackClick !== false) {
                        void logWaClick({
                          productId: product.id,
                          umkmId: umkm.id,
                          sourcePage: `/produk/${product.slug}`,
                        });
                      }
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-canvas shadow-sm transition-all hover:bg-forest-deep"
                  >
                    <MessageCircle className="h-4.5 w-4.5 text-gold" />
                    Pesan via WhatsApp
                  </a>

                  <div className="flex items-center justify-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowPreview((prev) => !prev)}
                      className="font-medium text-sage underline-offset-4 hover:text-forest-deep hover:underline"
                    >
                      {showPreview ? "Sembunyikan draf pesan" : "Lihat pratinjau draf pesan"}
                    </button>
                    <span className="text-line">•</span>
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-1 font-medium text-sage hover:text-forest-deep"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Salin draf
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    disabled
                    className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-stone-200 px-6 py-3.5 text-sm font-semibold text-stone-500"
                  >
                    Stok Sedang Habis
                  </button>
                  {inquiryUrl && (
                    <a
                      href={inquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest/25 bg-forest-soft/60 px-6 py-2.5 text-xs font-semibold text-forest-deep transition-colors hover:bg-forest-soft"
                    >
                      <MessageCircle className="h-4 w-4 text-forest" />
                      Tanya Jadwal Restok via WhatsApp
                    </a>
                  )}
                </div>
              )}

              {/* Draft Preview */}
              {showPreview && !isOutOfStock && (
                <div className="rounded-2xl border border-line bg-sand/60 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-deep">
                    Pratinjau Pesan ke {formatDisplayPhone(umkm.whatsappNumber)}
                  </p>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink">
                    {orderMessage}
                  </pre>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-2xl bg-forest-soft/60 px-3.5 py-2.5 text-xs text-forest-deep">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <p>
                  Transaksi dan pembayaran dilakukan langsung dengan pelaku UMKM tanpa biaya
                  tambahan platform.
                </p>
              </div>
            </div>
          </div>

          {/* Info UMKM Card */}
          <div className="rounded-3xl border border-line bg-surface p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep">
              Informasi Pelaku UMKM
            </p>
            <div className="mt-3 flex items-start gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-sand">
                <Image
                  src={umkm.coverImage}
                  alt={umkm.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="flex items-center gap-1.5 font-serif text-lg font-semibold text-forest-deep">
                  {umkm.name}
                  {umkm.verified && (
                    <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                  )}
                </h2>
                <p className="text-xs font-medium text-sage">
                  Pengelola: {umkm.ownerName} • Sejak {umkm.establishedYear}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{umkm.shortBio}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-2.5 border-t border-line/70 pt-4 text-xs text-muted sm:grid-cols-2">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" />
                <span>{umkm.hamlet}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" />
                <span>{umkm.operatingHours}</span>
              </p>
              <p className="flex items-start gap-2 sm:col-span-2">
                <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" />
                <span>WhatsApp: {formatDisplayPhone(umkm.whatsappNumber)}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-line pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
                Rekomendasi Serupa
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-forest-deep">
                Produk Lain dari Desa Galumpit
              </h2>
            </div>
            <Link
              href="/umkm"
              className="text-xs font-semibold text-forest hover:text-gold-deep"
            >
              Lihat semua →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map(({ product: relProduct, umkm: relUmkm }) => (
              <ProductCard key={relProduct.id} product={relProduct} umkm={relUmkm} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
