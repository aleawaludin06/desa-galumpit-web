import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Product, Umkm } from "@/types";
import { CATEGORY_LABELS, formatRupiah } from "@/lib/format";
import { CategoryPill, StockBadge } from "@/components/ui/Badge";

interface ProductCardProps {
  product: Product;
  umkm?: Umkm;
}

export function ProductCard({ product, umkm }: ProductCardProps) {
  const imageSrc = product.images[0] ?? "/images/hero-galumpit.jpg";

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-forest/25 hover:shadow-earth-lg"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <StockBadge status={product.stockStatus} compact />
        </div>
        {product.featured && (
          <div className="absolute right-3 top-3 rounded-full bg-forest-deep/85 px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wide text-gold backdrop-blur-sm">
            Unggulan
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <CategoryPill label={CATEGORY_LABELS[product.categorySlug]} />
          {umkm && (
            <span className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] text-muted">
              <MapPin className="h-3 w-3 shrink-0 text-gold-deep" />
              <span className="truncate">{umkm.hamlet.replace(/Dusun \d+\s*—\s*/i, "")}</span>
            </span>
          )}
        </div>

        <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-forest-deep transition-colors group-hover:text-forest">
          {product.name}
        </h3>

        {umkm && (
          <p className="mt-1 text-xs font-medium text-sage">{umkm.name}</p>
        )}

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {product.shortDescription}
        </p>

        <div className="mt-auto flex items-end justify-between border-t border-line/70 pt-4">
          <div>
            <p className="text-lg font-bold tracking-tight text-forest-deep">
              {formatRupiah(product.price)}
            </p>
            <p className="text-[11px] text-muted">per {product.unit}</p>
          </div>

          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-canvas text-forest transition-all group-hover:border-forest group-hover:bg-forest group-hover:text-canvas">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
