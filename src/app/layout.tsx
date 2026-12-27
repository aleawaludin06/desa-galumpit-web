import type { Metadata } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Portal Sentra UMKM & Profil Desa Galumpit",
    template: "%s | Desa Galumpit",
  },
  description:
    "Katalog produk unggulan UMKM dan profil resmi Desa Galumpit. Dikembangkan bersama KKN Kelompok 32 UNSIKA dengan pemesanan langsung via WhatsApp.",
  keywords: [
    "Desa Galumpit",
    "UMKM Desa Galumpit",
    "KKN UNSIKA",
    "KKN Kelompok 32 UNSIKA",
    "Produk Lokal",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${lora.variable}`}>
      <body className="min-h-screen bg-canvas text-ink antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}
