import Image from "next/image";
import { BadgeCheck, Clock, MapPin, MessageCircle } from "lucide-react";
import type { Umkm } from "@/types";
import { CATEGORY_LABELS } from "@/lib/format";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { CategoryPill } from "@/components/ui/Badge";

interface UmkmCardProps {
  umkm: Umkm;
  productCount: number;
  onSelectUmkm?: (umkmId: string) => void;
}

export function UmkmCard({ umkm, productCount, onSelectUmkm }: UmkmCardProps) {
  const waUrl = buildWhatsappUrl(
    umkm.whatsappNumber,
    `Halo ${umkm.name}, saya mengetahui usaha Anda melalui Portal Sentra UMKM Desa Galumpit dan ingin bertanya seputar produk yang tersedia.`
  );

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-300 hover:border-forest/25 hover:shadow-earth">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
        <Image
          src={umkm.coverImage}
          alt={umkm.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <CategoryPill label={CATEGORY_LABELS[umkm.categorySlug]} />
          <span className="rounded-full bg-surface/90 px-2.5 py-0.5 text-[11px] font-semibold text-forest-deep">
            {productCount} Produk
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-1.5 font-serif text-lg font-semibold text-forest-deep">
              {umkm.name}
              {umkm.verified && (
                <BadgeCheck
                  className="h-4 w-4 shrink-0 text-emerald-700"
                  aria-label="UMKM terverifikasi desa"
                />
              )}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-muted">
              Pengelola: {umkm.ownerName}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-gold-soft px-2.5 py-0.5 text-[10.5px] font-semibold text-gold-deep">
            Sejak {umkm.establishedYear}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
          {umkm.shortBio}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-muted">
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-deep" />
            <span>{umkm.hamlet}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-gold-deep" />
            <span>{umkm.operatingHours}</span>
          </p>
        </div>

        <div className="mt-5 flex items-center gap-2 border-t border-line/70 pt-4">
          {onSelectUmkm && (
            <button
              type="button"
              onClick={() => onSelectUmkm(umkm.id)}
              className="flex-1 rounded-full border border-forest/20 bg-forest-soft/60 px-3 py-2 text-xs font-semibold text-forest-deep transition-colors hover:bg-forest-soft"
            >
              Lihat Produk
            </button>
          )}
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-forest px-3 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-forest-deep"
            >
              <MessageCircle className="h-3.5 w-3.5 text-gold" />
              Chat WA
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
