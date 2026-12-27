import type { StockStatus } from "@/types";
import { STOCK_STATUS_META } from "@/lib/format";

interface StockBadgeProps {
  status: StockStatus;
  compact?: boolean;
}

export function StockBadge({ status, compact = false }: StockBadgeProps) {
  const meta = STOCK_STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      } ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

interface CategoryPillProps {
  label: string;
}

export function CategoryPill({ label }: CategoryPillProps) {
  return (
    <span className="inline-flex items-center rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-medium text-forest tracking-wide">
      {label}
    </span>
  );
}
