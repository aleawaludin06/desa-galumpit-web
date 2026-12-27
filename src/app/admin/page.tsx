import type { Metadata } from "next";
import { AuthGuard } from "@/components/admin/AuthGuard";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Panel pengelolaan data UMKM, produk, kategori, profil desa, dan pengaturan WhatsApp Desa Galumpit.",
};

export default function AdminPage() {
  return (
    <AuthGuard>
      <AdminDashboardClient />
    </AuthGuard>
  );
}
