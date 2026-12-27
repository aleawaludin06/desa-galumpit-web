"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShieldCheck, X } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/umkm", label: "Direktori UMKM" },
  { href: "/profil", label: "Profil Desa" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 rounded-xl"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-forest-soft text-forest-deep"
                    : "text-muted hover:bg-sand/70 hover:text-forest-deep"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-forest-deep transition-all hover:border-forest/30 hover:bg-sand/60"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-gold-deep" />
            Admin
          </Link>
          <Link
            href="/umkm"
            className="inline-flex items-center justify-center rounded-full bg-forest px-4 py-2 text-xs font-semibold text-canvas shadow-sm transition-colors hover:bg-forest-deep"
          >
            Belanja Lokal
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-forest-deep transition-colors hover:bg-sand md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-canvas px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-forest-soft text-forest-deep"
                      : "text-ink hover:bg-sand"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-line pt-3">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-semibold text-forest-deep"
              >
                <ShieldCheck className="h-4 w-4 text-gold-deep" />
                Panel Admin
              </Link>
              <Link
                href="/umkm"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-xl bg-forest px-3 py-2.5 text-sm font-semibold text-canvas"
              >
                Lihat Katalog
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
