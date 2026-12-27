import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Compass,
  MapPin,
  MessageCircle,
  Palette,
  ShoppingBag,
  Sprout,
  UtensilsCrossed,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductCard } from "@/components/ui/ProductCard";
import { CATEGORY_LABELS } from "@/lib/format";
import {
  fetchCategories,
  fetchProducts,
  fetchUmkmList,
  fetchVillageProfile,
} from "@/lib/repository";

export const revalidate = 60;

const CATEGORY_ICON_MAP = {
  UtensilsCrossed,
  Palette,
  Sprout,
  BriefcaseBusiness,
};

export default async function HomePage() {
  const [catRes, prodRes, umkmRes, profileRes] = await Promise.all([
    fetchCategories(),
    fetchProducts(),
    fetchUmkmList(),
    fetchVillageProfile(),
  ]);

  const categories = catRes.data;
  const umkmList = umkmRes.data;
  const villageProfile = profileRes.data;

  const activeProducts = prodRes.data.filter((p) => p.active);
  const featuredProducts = activeProducts.filter((p) => p.featured).slice(0, 6);
  const featuredUmkm = umkmList.filter((u) => u.featured).slice(0, 3);
  const umkmById = new Map(umkmList.map((u) => [u.id, u]));

  const readyCount = activeProducts.filter((p) => p.stockStatus === "ada").length;

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-forest-deep shadow-earth-lg">
          <div className="absolute inset-0">
            <Image
              src={villageProfile.heroImage}
              alt="Panorama persawahan dan perbukitan Desa Galumpit di pagi hari"
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover object-center opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/92 via-forest-deep/75 to-forest-deep/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-transparent to-transparent" />
          </div>

          <div className="relative px-6 py-16 sm:px-12 sm:py-22 lg:px-16 lg:py-26">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-forest-deep/65 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-gold backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                Portal Resmi Sentra UMKM • KKN Kelompok 32 UNSIKA
              </span>

              <h1 className="mt-5 font-serif text-3xl font-semibold leading-[1.15] tracking-tight text-canvas sm:text-5xl lg:text-[3.25rem]">
                Cita Rasa &amp; Karya Asli Warga{" "}
                <span className="text-gold">Desa Galumpit</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-canvas/85 sm:text-lg">
                Temukan gula aren murni, kopi sangrai lokal, anyaman bambu, kain
                ecoprint, hingga jasa katering desa. Pesan langsung ke pelaku usaha
                dengan aman melalui WhatsApp.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/umkm"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-forest-deep shadow-sm transition-all hover:bg-[#d1aa58]"
                >
                  Jelajahi Direktori UMKM
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/profil"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-canvas/35 bg-canvas/10 px-6 py-3.5 text-sm font-semibold text-canvas backdrop-blur-sm transition-colors hover:bg-canvas/20"
                >
                  <Compass className="h-4 w-4 text-gold" />
                  Kenali Profil Desa
                </Link>
              </div>
            </div>

            {/* Compact stats strip */}
            <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:max-w-3xl">
              <div className="rounded-2xl border border-canvas/15 bg-forest-deep/65 px-4 py-3.5 backdrop-blur-md">
                <p className="font-serif text-2xl font-semibold text-gold">
                  {umkmList.length}
                </p>
                <p className="mt-0.5 text-xs text-canvas/75">UMKM Terdata</p>
              </div>
              <div className="rounded-2xl border border-canvas/15 bg-forest-deep/65 px-4 py-3.5 backdrop-blur-md">
                <p className="font-serif text-2xl font-semibold text-gold">
                  {activeProducts.length}
                </p>
                <p className="mt-0.5 text-xs text-canvas/75">Produk &amp; Jasa</p>
              </div>
              <div className="rounded-2xl border border-canvas/15 bg-forest-deep/65 px-4 py-3.5 backdrop-blur-md">
                <p className="font-serif text-2xl font-semibold text-gold">
                  {readyCount}
                </p>
                <p className="mt-0.5 text-xs text-canvas/75">Siap Kirim (Ada)</p>
              </div>
              <div className="rounded-2xl border border-canvas/15 bg-forest-deep/65 px-4 py-3.5 backdrop-blur-md">
                <p className="font-serif text-2xl font-semibold text-gold">
                  {categories.length}
                </p>
                <p className="mt-0.5 text-xs text-canvas/75">Kategori Unggulan</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan Kategori */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Ragam Potensi Lokal
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep sm:text-3xl">
              Jelajahi Berdasarkan Kategori
            </h2>
          </div>
          <Link
            href="/umkm"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-gold-deep"
          >
            Lihat semua katalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = CATEGORY_ICON_MAP[category.icon];
            const count = activeProducts.filter(
              (p) => p.categorySlug === category.slug
            ).length;

            return (
              <Link
                key={category.id}
                href={`/umkm?kategori=${category.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-forest/30 hover:shadow-earth"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-soft text-forest transition-colors group-hover:bg-forest group-hover:text-gold">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold text-forest-deep">
                    {count} item
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-lg font-semibold text-forest-deep">
                  {category.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {category.description}
                </p>

                <div className="mt-auto flex items-center justify-between pt-4 text-xs font-semibold text-sage group-hover:text-forest">
                  <span>{category.accentNote}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Highlight Produk Unggulan */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Pilihan Editor Desa
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep sm:text-3xl">
              Produk &amp; Layanan Unggulan
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
              Kurasi produk terbaik dari pelaku UMKM Desa Galumpit yang siap dipesan
              langsung untuk kebutuhan harian maupun oleh-oleh.
            </p>
          </div>
          <Link
            href="/umkm"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-forest/25 bg-surface px-5 py-2.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-forest hover:text-canvas"
          >
            Semua Produk
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              umkm={umkmById.get(product.umkmId)}
            />
          ))}
        </div>
      </section>

      {/* Highlight Pelaku UMKM */}
      <section className="border-y border-line bg-sand/65 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
                Cerita di Balik Karya
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep sm:text-3xl">
                UMKM Unggulan Desa Galumpit
              </h2>
            </div>
            <Link
              href="/umkm?tampilan=umkm"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-gold-deep"
            >
              Lihat semua UMKM
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {featuredUmkm.map((umkm) => (
              <div
                key={umkm.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-earth"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
                  <Image
                    src={umkm.coverImage}
                    alt={umkm.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-deep">
                      {CATEGORY_LABELS[umkm.categorySlug]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Terdata
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-semibold text-forest-deep">
                    {umkm.name}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 text-gold-deep" />
                    {umkm.hamlet}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                    {umkm.shortBio}
                  </p>
                  <div className="mt-auto pt-4">
                    <Link
                      href={`/umkm?kategori=${umkm.categorySlug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-gold-deep"
                    >
                      Lihat produk kategori ini
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alur Pemesanan Singkat */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
            Mudah &amp; Tanpa Perantara
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep sm:text-3xl">
            Cara Memesan Produk Desa
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Pilih Produk Lokal",
              desc: "Cari berdasarkan nama, kategori, atau status stok (Ada/PO) melalui direktori UMKM.",
              icon: ShoppingBag,
            },
            {
              step: "02",
              title: "Atur Jumlah & Catatan",
              desc: "Sesuaikan jumlah pesanan, tambahkan nama dan catatan khusus seperti varian rasa atau jadwal ambil.",
              icon: MapPin,
            },
            {
              step: "03",
              title: "Kirim via WhatsApp",
              desc: "Pesan otomatis tersusun rapi menuju nomor WhatsApp pemilik UMKM untuk konfirmasi langsung.",
              icon: MessageCircle,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-line bg-surface p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest text-gold">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-serif text-2xl font-semibold text-sand-strong">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-forest-deep">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-forest px-6 py-12 text-center sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-gold/15 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-canvas/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Dukung Ekonomi Desa Galumpit
            </p>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-canvas sm:text-4xl">
              Setiap Pembelian Menggerakkan Karya Warga Lokal
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-canvas/80 sm:text-base">
              Jelajahi seluruh produk unggulan warga atau pelajari sejarah, visi-misi,
              serta kontak perangkat Desa Galumpit.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/umkm"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-[#d1aa58]"
              >
                Buka Direktori UMKM
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/profil"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-canvas/30 bg-transparent px-6 py-3.5 text-sm font-semibold text-canvas transition-colors hover:bg-canvas/10"
              >
                Lihat Profil Desa
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
