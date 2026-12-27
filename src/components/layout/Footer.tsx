import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { CATEGORIES, VILLAGE_PROFILE } from "@/data/mock";
import { BrandMark } from "@/components/ui/BrandMark";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-forest-deep bg-forest-deep text-canvas">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <BrandMark inverted subtitle="KKN Kelompok 32 UNSIKA" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-canvas/75">
              Portal resmi katalog produk UMKM dan informasi potensi Desa Galumpit.
              Mendukung ekonomi lokal dengan akses pemesanan langsung ke pelaku usaha
              melalui WhatsApp.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              {VILLAGE_PROFILE.kknAttribution}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-canvas/80">
              <li>
                <Link href="/" className="transition-colors hover:text-gold">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/umkm" className="transition-colors hover:text-gold">
                  Direktori UMKM
                </Link>
              </li>
              <li>
                <Link href="/profil" className="transition-colors hover:text-gold">
                  Profil Desa
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-gold">
                  Panel Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Kategori UMKM
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-canvas/80">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/umkm?kategori=${cat.slug}`}
                    className="transition-colors hover:text-gold"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Village Office Info */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Kantor Desa
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-canvas/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{VILLAGE_PROFILE.officeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold" />
                <span>{VILLAGE_PROFILE.officeHours}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <span className="break-all">{VILLAGE_PROFILE.officeEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-canvas/10 pt-6 text-xs text-canvas/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Portal Sentra UMKM &amp; Profil Desa Galumpit.</p>
          <p>Disiapkan siap deploy ke Vercel &amp; integrasi Supabase.</p>
        </div>
      </div>
    </footer>
  );
}
