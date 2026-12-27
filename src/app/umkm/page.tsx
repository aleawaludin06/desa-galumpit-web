import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { UmkmDirectoryClient } from "@/components/umkm/UmkmDirectoryClient";
import { fetchCategories, fetchProducts, fetchUmkmList } from "@/lib/repository";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Direktori UMKM",
  description:
    "Cari dan filter produk unggulan UMKM Desa Galumpit berdasarkan kategori dan status stok.",
};

function DirectoryFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-8 w-56 animate-pulse rounded-xl bg-sand" />
      <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-lg bg-sand" />
      <div className="mt-8 h-36 animate-pulse rounded-3xl bg-sand/80" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-80 animate-pulse rounded-2xl bg-sand/70" />
        ))}
      </div>
    </div>
  );
}

export default async function UmkmPage() {
  const [catRes, prodRes, umkmRes] = await Promise.all([
    fetchCategories(),
    fetchProducts(),
    fetchUmkmList(),
  ]);

  return (
    <PublicShell>
      <Suspense fallback={<DirectoryFallback />}>
        <UmkmDirectoryClient
          categories={catRes.data}
          products={prodRes.data}
          umkmList={umkmRes.data}
        />
      </Suspense>
    </PublicShell>
  );
}
