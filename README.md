# Portal Sentra UMKM & Profil Desa Galumpit

Website informasi profil desa dan katalog produk UMKM **Desa Galumpit** yang dikembangkan bersama **KKN Kelompok 32 UNSIKA**. Dibangun menggunakan **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS** dengan lapisan integrasi **Supabase** yang siap diaktifkan kapan saja.

> Aplikasi berjalan langsung menggunakan **data mock lokal** tanpa perlu mengisi variabel lingkungan terlebih dahulu.

## Fitur & Halaman

- **`/` (Beranda)**: Hero Desa Galumpit, ringkasan 4 kategori, highlight produk & UMKM unggulan, alur pemesanan, serta CTA menuju direktori.
- **`/umkm` (Direktori UMKM)**: Pencarian nama produk/UMKM/dusun, filter kategori (`Kuliner`, `Kriya`, `Pertanian/Olahan`, `Jasa`), filter status stok (`Ada`, `PO`, `Habis`), serta tab tampilan Produk / Pelaku UMKM.
- **`/produk/[slug]` (Detail Produk)**: Galeri foto interaktif, harga Rupiah, status stok, deskripsi, info UMKM, pengaturan jumlah pesanan, catatan pembeli, pratinjau pesan, dan tombol **Pesan via WhatsApp** (nomor otomatis dinormalkan & pesan disanitasi agar bebas karakter aneh).
- **`/profil` (Profil Desa)**: Narasi sejarah & potensi desa, ringkasan per dusun, visi-misi, koordinat lokasi ilustrasi, dan kontak perangkat desa.
- **`/admin` (Dashboard Admin)**: Sidebar lengkap (`Ringkasan`, `UMKM`, `Produk`, `Kategori`, `Profil Desa`, `Pengaturan WA`), kartu statistik (`Produk Aktif`, `UMKM Terdaftar`, `Klik WA Bulan Ini`), modal `+ Tambah Produk` & `+ Tambah UMKM`, tabel `Daftar Produk Terbaru` dengan aksi Edit/Hapus, serta **placeholder Auth Guard Supabase Auth** (dilengkapi mode pratinjau layar login).

## Struktur Proyek

```text
desa-galumpit-web/
├── public/images/              # Aset foto bernuansa earth-tone
├── src/
│   ├── app/
│   │   ├── admin/page.tsx      # Dashboard admin
│   │   ├── produk/[slug]/      # Detail produk & pemesanan WA
│   │   ├── profil/page.tsx     # Profil Desa Galumpit
│   │   ├── umkm/page.tsx       # Direktori UMKM & filter
│   │   ├── globals.css         # Token tema earth-tone Tailwind v4
│   │   ├── layout.tsx          # Font (Lora + Plus Jakarta Sans) & metadata
│   │   └── page.tsx            # Beranda
│   ├── components/
│   │   ├── admin/              # AuthGuard, dashboard client, modal CRUD
│   │   ├── layout/             # Navbar, Footer, PublicShell
│   │   ├── produk/             # Komponen detail produk & pemesanan WA
│   │   ├── ui/                 # Badge, BrandMark, ProductCard, UmkmCard
│   │   └── umkm/               # Pencarian & filter direktori UMKM
│   ├── data/
│   │   └── mock.ts             # Data mock UMKM, produk, kategori, profil desa
│   ├── lib/
│   │   ├── format.ts           # Format Rupiah, angka, slug, status stok
│   │   ├── supabase.ts         # Client Supabase aman (fallback null jika env kosong)
│   │   └── whatsapp.ts         # Normalisasi nomor & penyusun draf pesan WA aman
│   └── types/
│       ├── database.ts         # Skema tipe tabel Supabase
│       └── index.ts            # Tipe domain aplikasi
└── .env.local.example          # Template variabel lingkungan
```

## Menjalankan di Lokal

1. Pastikan **Node.js 18+** (disarankan LTS 20/22/24) sudah terpasang.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. (Opsional) Salin template variabel lingkungan jika ingin menyiapkan koneksi Supabase:
   ```bash
   cp .env.local.example .env.local
   ```
   > Di Windows PowerShell: `Copy-Item .env.local.example .env.local`
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di browser.

## Perintah Penting

```bash
npm run dev        # Menjalankan server development lokal
npm run typecheck  # Memeriksa tipe TypeScript
npm run build      # Membangun versi produksi (siap Vercel)
npm run start      # Menjalankan hasil build produksi secara lokal
```

## Catatan Integrasi Supabase & Keamanan

- **Jangan hardcode API key atau secret** di dalam kode maupun file yang di-commit ke Git. Gunakan `.env.local` (sudah masuk `.gitignore`).
- Sebelum membuka halaman `/admin` di produksi:
  1. Jalankan [docs/supabase_schema.sql](docs/supabase_schema.sql) di **Supabase SQL Editor** (membuat tabel `categories`, `umkm`, `products`, `village_profile`, `wa_settings`, `wa_click_logs`, seed data awal, bucket Storage `product-images`, dan RLS policy).
  2. Buat akun admin di **Authentication → Users** (nonaktifkan Sign Up publik bila tidak diperlukan).
  3. Di halaman `/admin`, login menggunakan Supabase Auth; perubahan CRUD & upload foto akan langsung tersimpan ke Supabase. Jika belum login, aplikasi tetap berjalan aman dalam mode pratinjau lokal.
- Data alamat, koordinat, dan nomor telepon pada `src/data/mock.ts` adalah **data contoh**—perbarui sesuai hasil pendataan resmi KKN Kelompok 32 UNSIKA di Desa Galumpit.

## Deploy Gratis ke Vercel

1. Push repository ini ke GitHub.
2. Masuk ke [Vercel](https://vercel.com), pilih **Add New → Project**, lalu impor `desa-galumpit-web`.
3. (Opsional) Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` pada **Environment Variables**.
4. Klik **Deploy**.
