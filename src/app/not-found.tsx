import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-soft text-gold-deep">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
          Halaman 404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-forest-deep sm:text-4xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Maaf, halaman atau produk yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-forest-deep"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/umkm"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-sand"
          >
            Buka Direktori UMKM
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
