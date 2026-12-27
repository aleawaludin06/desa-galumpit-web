import { Leaf } from "lucide-react";

interface BrandMarkProps {
  inverted?: boolean;
  subtitle?: string;
}

export function BrandMark({
  inverted = false,
  subtitle = "Sentra UMKM & Profil Desa",
}: BrandMarkProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
          inverted
            ? "border-gold/50 bg-gold/15 text-gold"
            : "border-forest/15 bg-forest text-gold"
        }`}
      >
        <Leaf className="h-4.5 w-4.5" strokeWidth={2} />
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`font-serif text-base font-semibold tracking-tight ${
            inverted ? "text-canvas" : "text-forest-deep"
          }`}
        >
          Desa Galumpit
        </span>
        <span
          className={`text-[10.5px] font-medium tracking-wide ${
            inverted ? "text-canvas/70" : "text-muted"
          }`}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
}
