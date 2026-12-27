import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductDetailClient } from "@/components/produk/ProductDetailClient";
import { INITIAL_PRODUCTS } from "@/data/mock";
import {
  fetchProductBySlug,
  fetchProducts,
  fetchUmkmList,
  fetchWaSettings,
} from "@/lib/repository";

export const revalidate = 60;
export const dynamicParams = true;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const prodRes = await fetchProducts();
  const source = prodRes.data.length > 0 ? prodRes.data : INITIAL_PRODUCTS;
  return source.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const prodRes = await fetchProductBySlug(slug);
  const product = prodRes.data;

  if (!product) {
    return { title: "Produk Tidak Ditemukan" };
  }

  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [prodRes, umkmRes, allProdRes, waSettingsRes] = await Promise.all([
    fetchProductBySlug(slug),
    fetchUmkmList(),
    fetchProducts(),
    fetchWaSettings(),
  ]);

  const product = prodRes.data;
  if (!product) {
    notFound();
  }

  const umkm = umkmRes.data.find((u) => u.id === product.umkmId);
  if (!umkm) {
    notFound();
  }

  const umkmById = new Map(umkmRes.data.map((u) => [u.id, u]));
  const relatedProducts = allProdRes.data
    .filter((p) => p.id !== product.id && p.active)
    .sort((a, b) => {
      const aMatch = a.categorySlug === product.categorySlug ? 1 : 0;
      const bMatch = b.categorySlug === product.categorySlug ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3)
    .map((p) => ({
      product: p,
      umkm: umkmById.get(p.umkmId),
    }));

  return (
    <PublicShell>
      <ProductDetailClient
        product={product}
        umkm={umkm}
        relatedProducts={relatedProducts}
        waSettings={waSettingsRes.data}
      />
    </PublicShell>
  );
}
