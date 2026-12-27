-- ============================================================================
-- Portal Sentra UMKM & Profil Desa Galumpit — KKN Kelompok 32 UNSIKA
-- Skema Database, Seed Data Awal, Bucket Storage & RLS Policy untuk Supabase
--
-- Cara pakai:
-- 1. Buka Dashboard Supabase > SQL Editor > New Query.
-- 2. Tempel seluruh isi file ini lalu klik "Run".
-- 3. Aman dijalankan ulang (idempotent: IF NOT EXISTS, DROP POLICY IF EXISTS,
--    ON CONFLICT).
-- 4. Buat akun admin di menu Authentication > Users > Add User (matikan
--    "Allow new users to sign up" di Authentication > Providers jika panel
--    admin hanya untuk perangkat desa).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Helper Trigger updated_at
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Tabel-tabel Utama
-- ----------------------------------------------------------------------------

-- 2a. Kategori UMKM
create table if not exists public.categories (
  id text primary key default ('cat-' || replace(gen_random_uuid()::text, '-', '')),
  slug text not null unique check (length(trim(slug)) > 0),
  name text not null,
  short_label text not null,
  description text not null default '',
  icon text not null default 'Sprout',
  accent_note text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2b. Pelaku UMKM
create table if not exists public.umkm (
  id text primary key default ('umkm-' || replace(gen_random_uuid()::text, '-', '')),
  slug text not null unique,
  name text not null,
  owner_name text not null,
  category_slug text not null references public.categories(slug) on update cascade on delete restrict,
  hamlet text not null,
  address text not null default '',
  whatsapp_number text not null,
  operating_hours text not null default 'Senin–Sabtu, 08.00–16.00 WIB',
  established_year integer not null default extract(year from now())::int,
  verified boolean not null default true,
  featured boolean not null default false,
  short_bio text not null default '',
  description text not null default '',
  cover_image text not null default '/images/produk-gula-aren.jpg',
  tags text[] not null default '{}',
  wa_clicks_month integer not null default 0 check (wa_clicks_month >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_umkm_updated_at on public.umkm;
create trigger trg_umkm_updated_at
  before update on public.umkm
  for each row execute function public.handle_updated_at();

create index if not exists idx_umkm_category_slug on public.umkm(category_slug);
create index if not exists idx_umkm_featured on public.umkm(featured);

-- 2c. Produk & Jasa UMKM
create table if not exists public.products (
  id text primary key default ('prod-' || replace(gen_random_uuid()::text, '-', '')),
  slug text not null unique,
  umkm_id text not null references public.umkm(id) on delete cascade,
  name text not null,
  category_slug text not null references public.categories(slug) on update cascade on delete restrict,
  price integer not null default 0 check (price >= 0),
  unit text not null default 'pcs',
  stock_status text not null default 'ada' check (stock_status in ('ada', 'po', 'habis')),
  min_order integer not null default 1 check (min_order >= 1),
  po_estimate_days integer check (po_estimate_days is null or po_estimate_days >= 1),
  featured boolean not null default false,
  active boolean not null default true,
  short_description text not null default '',
  description text not null default '',
  highlights text[] not null default '{}',
  images text[] not null default '{}',
  wa_clicks_month integer not null default 0 check (wa_clicks_month >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

create index if not exists idx_products_umkm_id on public.products(umkm_id);
create index if not exists idx_products_category_slug on public.products(category_slug);
create index if not exists idx_products_stock_status on public.products(stock_status);
create index if not exists idx_products_active_featured on public.products(active, featured);

-- 2d. Profil Desa (baris tunggal id = 1)
create table if not exists public.village_profile (
  id integer primary key default 1 check (id = 1),
  name text not null,
  tagline text not null default '',
  district text not null default '',
  regency text not null default '',
  province text not null default 'Jawa Barat',
  postal_code text not null default '',
  coordinates jsonb not null default '{}'::jsonb,
  office_address text not null default '',
  office_email text not null default '',
  office_hours text not null default '',
  hero_image text not null default '/images/hero-galumpit.jpg',
  profile_image text not null default '/images/hero-galumpit.jpg',
  summary text not null default '',
  history_paragraphs jsonb not null default '[]'::jsonb,
  potential_highlights jsonb not null default '[]'::jsonb,
  vision text not null default '',
  missions jsonb not null default '[]'::jsonb,
  hamlets jsonb not null default '[]'::jsonb,
  officials jsonb not null default '[]'::jsonb,
  kkn_attribution text not null default 'Dikembangkan bersama KKN Kelompok 32 UNSIKA',
  data_notice text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_village_profile_updated_at on public.village_profile;
create trigger trg_village_profile_updated_at
  before update on public.village_profile
  for each row execute function public.handle_updated_at();

-- 2e. Pengaturan Template WhatsApp (baris tunggal id = 1)
create table if not exists public.wa_settings (
  id integer primary key default 1 check (id = 1),
  default_admin_number text not null default '6281200000000',
  greeting_header text not null default 'Halo, saya ingin memesan produk dari Portal Sentra UMKM Desa Galumpit.',
  closing_footer text not null default 'Mohon konfirmasi ketersediaan stok dan pengiriman. Terima kasih.',
  include_product_link boolean not null default true,
  auto_track_click boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_wa_settings_updated_at on public.wa_settings;
create trigger trg_wa_settings_updated_at
  before update on public.wa_settings
  for each row execute function public.handle_updated_at();

-- 2f. Log Klik WhatsApp (opsional untuk statistik bulanan)
create table if not exists public.wa_click_logs (
  id text primary key default ('wac-' || replace(gen_random_uuid()::text, '-', '')),
  product_id text references public.products(id) on delete set null,
  umkm_id text references public.umkm(id) on delete set null,
  source_page text not null default '/produk',
  created_at timestamptz not null default now()
);

create index if not exists idx_wa_click_logs_created_at on public.wa_click_logs(created_at desc);

-- ----------------------------------------------------------------------------
-- 3. RPC Aman untuk Mencatat Klik WA Publik tanpa Membuka Policy INSERT/UPDATE
-- ----------------------------------------------------------------------------
create or replace function public.record_wa_click(
  p_product_id text,
  p_umkm_id text,
  p_source_page text default '/produk'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_product_id is not null then
    update public.products
      set wa_clicks_month = wa_clicks_month + 1
      where id = p_product_id;
  end if;

  if p_umkm_id is not null then
    update public.umkm
      set wa_clicks_month = wa_clicks_month + 1
      where id = p_umkm_id;
  end if;

  insert into public.wa_click_logs (product_id, umkm_id, source_page)
  values (p_product_id, p_umkm_id, left(coalesce(p_source_page, '/produk'), 120));
end;
$$;

grant execute on function public.record_wa_click(text, text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
--    - SELECT publik (anon & authenticated) untuk katalog & profil desa
--    - INSERT / UPDATE / DELETE khusus pengguna authenticated (admin)
--
--    TIPS KEAMANAN PRODUKSI:
--    Jika suatu saat pendaftaran publik (Sign Up) diaktifkan, ganti kondisi
--    `to authenticated using (true)` dengan pemeriksaan role admin, misalnya:
--      (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
--    atau cek tabel allowlist `admin_users`.
-- ----------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.umkm enable row level security;
alter table public.products enable row level security;
alter table public.village_profile enable row level security;
alter table public.wa_settings enable row level security;
alter table public.wa_click_logs enable row level security;

-- Categories
drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "categories_insert_auth" on public.categories;
create policy "categories_insert_auth"
  on public.categories for insert
  to authenticated
  with check (true);

drop policy if exists "categories_update_auth" on public.categories;
create policy "categories_update_auth"
  on public.categories for update
  to authenticated
  using (true) with check (true);

drop policy if exists "categories_delete_auth" on public.categories;
create policy "categories_delete_auth"
  on public.categories for delete
  to authenticated
  using (true);

-- UMKM
drop policy if exists "umkm_select_public" on public.umkm;
create policy "umkm_select_public"
  on public.umkm for select
  to anon, authenticated
  using (true);

drop policy if exists "umkm_insert_auth" on public.umkm;
create policy "umkm_insert_auth"
  on public.umkm for insert
  to authenticated
  with check (true);

drop policy if exists "umkm_update_auth" on public.umkm;
create policy "umkm_update_auth"
  on public.umkm for update
  to authenticated
  using (true) with check (true);

drop policy if exists "umkm_delete_auth" on public.umkm;
create policy "umkm_delete_auth"
  on public.umkm for delete
  to authenticated
  using (true);

-- Products (publik hanya melihat produk aktif; admin authenticated melihat semua)
drop policy if exists "products_select_public" on public.products;
create policy "products_select_public"
  on public.products for select
  to anon, authenticated
  using (active = true or auth.role() = 'authenticated');

drop policy if exists "products_insert_auth" on public.products;
create policy "products_insert_auth"
  on public.products for insert
  to authenticated
  with check (true);

drop policy if exists "products_update_auth" on public.products;
create policy "products_update_auth"
  on public.products for update
  to authenticated
  using (true) with check (true);

drop policy if exists "products_delete_auth" on public.products;
create policy "products_delete_auth"
  on public.products for delete
  to authenticated
  using (true);

-- Village Profile
drop policy if exists "village_profile_select_public" on public.village_profile;
create policy "village_profile_select_public"
  on public.village_profile for select
  to anon, authenticated
  using (true);

drop policy if exists "village_profile_insert_auth" on public.village_profile;
create policy "village_profile_insert_auth"
  on public.village_profile for insert
  to authenticated
  with check (true);

drop policy if exists "village_profile_update_auth" on public.village_profile;
create policy "village_profile_update_auth"
  on public.village_profile for update
  to authenticated
  using (true) with check (true);

drop policy if exists "village_profile_delete_auth" on public.village_profile;
create policy "village_profile_delete_auth"
  on public.village_profile for delete
  to authenticated
  using (true);

-- WA Settings
drop policy if exists "wa_settings_select_public" on public.wa_settings;
create policy "wa_settings_select_public"
  on public.wa_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "wa_settings_insert_auth" on public.wa_settings;
create policy "wa_settings_insert_auth"
  on public.wa_settings for insert
  to authenticated
  with check (true);

drop policy if exists "wa_settings_update_auth" on public.wa_settings;
create policy "wa_settings_update_auth"
  on public.wa_settings for update
  to authenticated
  using (true) with check (true);

drop policy if exists "wa_settings_delete_auth" on public.wa_settings;
create policy "wa_settings_delete_auth"
  on public.wa_settings for delete
  to authenticated
  using (true);

-- WA Click Logs (hanya authenticated/admin yang dapat membaca/mengelola langsung)
drop policy if exists "wa_click_logs_select_auth" on public.wa_click_logs;
create policy "wa_click_logs_select_auth"
  on public.wa_click_logs for select
  to authenticated
  using (true);

drop policy if exists "wa_click_logs_insert_auth" on public.wa_click_logs;
create policy "wa_click_logs_insert_auth"
  on public.wa_click_logs for insert
  to authenticated
  with check (true);

drop policy if exists "wa_click_logs_update_auth" on public.wa_click_logs;
create policy "wa_click_logs_update_auth"
  on public.wa_click_logs for update
  to authenticated
  using (true) with check (true);

drop policy if exists "wa_click_logs_delete_auth" on public.wa_click_logs;
create policy "wa_click_logs_delete_auth"
  on public.wa_click_logs for delete
  to authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 5. Supabase Storage Bucket: product-images
--    - Publik bisa membaca (SELECT) agar foto tampil di katalog
--    - Upload/Update/Delete khusus pengguna authenticated (admin)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- maks 5 MB per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product_images_public_select" on storage.objects;
create policy "product_images_public_select"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_auth_insert" on storage.objects;
create policy "product_images_auth_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_auth_update" on storage.objects;
create policy "product_images_auth_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_auth_delete" on storage.objects;
create policy "product_images_auth_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');

-- ----------------------------------------------------------------------------
-- 6. Seed Data Awal — Desa Galumpit
-- ----------------------------------------------------------------------------

-- 6a. Seed Categories
insert into public.categories (id, slug, name, short_label, description, icon, accent_note, sort_order)
values
  (
    'cat-kuliner',
    'kuliner',
    'Kuliner',
    'Kuliner',
    'Camilan tradisional, kopi sangrai lokal, dan sajian rumahan khas warga Galumpit.',
    'UtensilsCrossed',
    'Siap santap & oleh-oleh',
    1
  ),
  (
    'cat-kriya',
    'kriya',
    'Kriya',
    'Kriya',
    'Anyaman bambu, kain ecoprint pewarna alam, serta kerajinan tangan bernilai seni.',
    'Palette',
    'Karya perajin lokal',
    2
  ),
  (
    'cat-pertanian',
    'pertanian-olahan',
    'Pertanian/Olahan',
    'Pertanian & Olahan',
    'Beras organik, gula aren cetak, hingga madu hutan murni hasil panen warga.',
    'Sprout',
    'Segar dari kebun desa',
    3
  ),
  (
    'cat-jasa',
    'jasa',
    'Jasa',
    'Jasa',
    'Layanan katering nasi liwet, paket acara desa, serta dukungan usaha harian.',
    'BriefcaseBusiness',
    'Melayani acara & harian',
    4
  )
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  short_label = excluded.short_label,
  description = excluded.description,
  icon = excluded.icon,
  accent_note = excluded.accent_note,
  sort_order = excluded.sort_order;

-- 6b. Seed UMKM
insert into public.umkm (
  id, slug, name, owner_name, category_slug, hamlet, address, whatsapp_number,
  operating_hours, established_year, verified, featured, short_bio, description,
  cover_image, tags, wa_clicks_month, created_at
)
values
  (
    'umkm-01', 'pawon-aren-galumpit', 'Pawon Aren Galumpit', 'Ibu Siti Rahmawati',
    'pertanian-olahan', 'Dusun 01 — Krajan', 'Jl. Raya Desa Galumpit RT 02/RW 01 (Contoh Alamat)',
    '0812-3456-7801', 'Senin–Sabtu, 07.30–16.30 WIB', 2018, true, true,
    'Pengrajin gula aren cetak dan gula semut murni dari nira kebun sendiri tanpa bahan campuran.',
    'Pawon Aren Galumpit mengolah nira aren segar setiap pagi menggunakan tungku kayu bakar tradisional. Produk dikemas rapi dalam daun pisang kering dan pouch higienis sehingga cocok untuk kebutuhan dapur rumah tangga maupun oleh-oleh.',
    '/images/produk-gula-aren.jpg', array['Alami', 'Tanpa Pengawet', 'Oleh-Oleh'], 86, '2026-01-12T00:00:00Z'
  ),
  (
    'umkm-02', 'bambu-karya-lestari', 'Bambu Karya Lestari', 'Bapak Hendra Kusuma',
    'kriya', 'Dusun 02 — Sukamaju', 'Kp. Sukamaju RT 05/RW 02 (Contoh Alamat)',
    '0857-2345-6702', 'Senin–Minggu, 08.00–17.00 WIB', 2016, true, true,
    'Kelompok perajin anyaman bambu rumah tangga, besek hantaran, dan nampan saji bergaya modern.',
    'Memanfaatkan bambu pilihan dari lereng desa, Bambu Karya Lestari menghadirkan kerajinan anyaman yang kuat, rapi, dan ramah lingkungan. Menerima pesanan custom untuk hampers acara, restoran, maupun kebutuhan rumah.',
    '/images/produk-anyaman-bambu.jpg', array['Ramah Lingkungan', 'Custom Order', 'Kerajinan Tangan'], 64, '2026-01-18T00:00:00Z'
  ),
  (
    'umkm-03', 'kopi-lereng-galumpit', 'Kopi Lereng Galumpit', 'Kang Deden Mulyana',
    'kuliner', 'Dusun 03 — Cibogo', 'Kp. Cibogo RT 01/RW 03 (Contoh Alamat)',
    '+62 813-9876-5403', 'Setiap hari, 08.00–20.00 WIB', 2020, true, true,
    'Sangrai skala kecil biji kopi robusta pilihan dengan karakter rasa cokelat, rempah, dan karamel hangat.',
    'Dipanen saat petik merah dari kebun warga lalu disangrai secara teliti dalam batch kecil agar kesegaran aroma selalu terjaga. Tersedia pilihan biji sangrai maupun gilingan sesuai metode seduh favorit Anda.',
    '/images/produk-kopi-desa.jpg', array['Roastery Lokal', 'Petik Merah', 'Kopi Nusantara'], 73, '2026-02-02T00:00:00Z'
  ),
  (
    'umkm-04', 'dapur-rasana-pisang', 'Dapur Rasana', 'Ibu Neni Marlina',
    'kuliner', 'Dusun 01 — Krajan', 'Jl. Balai Desa RT 04/RW 01 (Contoh Alamat)',
    '0821-4567-8904', 'Senin–Sabtu, 08.00–17.00 WIB', 2021, true, false,
    'Produsen keripik pisang kepok renyah aneka rasa rempah dan gurih manis khas rumahan.',
    'Dapur Rasana memilih pisang kepok matang pohon dari kebun warga sekitar. Diiris tipis merata dan digoreng menggunakan minyak baru sehingga menghasilkan tekstur renyah keemasan yang tidak berminyak.',
    '/images/produk-keripik-pisang.jpg', array['Camilan Renyah', 'Produksi Harian', 'Halal'], 52, '2026-02-10T00:00:00Z'
  ),
  (
    'umkm-05', 'gapoktan-tani-maju', 'Gapoktan Tani Maju', 'Bapak Asep Suryana',
    'pertanian-olahan', 'Dusun 02 — Sukamaju', 'Blok Sawah Wetan RT 03/RW 02 (Contoh Alamat)',
    '0852-1122-3305', 'Senin–Sabtu, 07.00–15.00 WIB', 2015, true, false,
    'Menyediakan beras organik pulen hasil panen kelompok tani serta olahan madu hutan musiman.',
    'Sebagai wadah petani lokal Desa Galumpit, Gapoktan Tani Maju mengelola budidaya padi ramah lingkungan dengan pupuk kompos alami serta menggiling gabah secara bertahap agar mutu beras tetap segar.',
    '/images/produk-beras-organik.jpg', array['Hasil Panen', 'Organik', 'Grosir & Eceran'], 41, '2026-02-19T00:00:00Z'
  ),
  (
    'umkm-06', 'galeri-ecoprint-sekar', 'Galeri Ecoprint Sekar', 'Ibu Rina Wulandari',
    'kriya', 'Dusun 03 — Cibogo', 'Kp. Cibogo RT 06/RW 03 (Contoh Alamat)',
    '0878-3344-5506', 'Selasa–Minggu, 09.00–17.00 WIB', 2022, true, true,
    'Kain dan selendang katun bermotif daun alami dengan teknik kukus pewarna nabati ramah lingkungan.',
    'Setiap helai kain dari Galeri Ecoprint Sekar memiliki motif daun unik yang tidak ada duanya. Menggunakan daun jati, kenikir, serta pewarna kulit kayu alami sehingga lembut di kulit dan bernilai koleksi.',
    '/images/produk-batik-ecoprint.jpg', array['Edisi Terbatas', 'Pewarna Alam', 'Fashion Lokal'], 58, '2026-03-01T00:00:00Z'
  ),
  (
    'umkm-07', 'madu-rimba-lestari', 'Madu Rimba Lestari', 'Bapak Usep Saepudin',
    'pertanian-olahan', 'Dusun 03 — Cibogo', 'Kp. Pasir Angin RT 04/RW 03 (Contoh Alamat)',
    '0819-6677-8807', 'Senin–Minggu, 08.00–16.00 WIB', 2019, true, false,
    'Madu hutan murni hasil panen lestari tanpa pemanasan tinggi untuk menjaga enzim alaminya.',
    'Madu Rimba Lestari memanen madu dari lebah liar di kawasan pepohonan hijau secara bertanggung jawab. Dikemas dalam botol kaca tersegel agar rasa floral alami dan nutrisinya tetap terjaga.',
    '/images/produk-gula-aren.jpg', array['Murni', 'Botol Kaca', 'Herbal'], 39, '2026-03-08T00:00:00Z'
  ),
  (
    'umkm-08', 'dapur-liwet-galumpit', 'Katering Liwet Galumpit', 'Ibu Teti Kuswati',
    'jasa', 'Dusun 01 — Krajan', 'Jl. Masjid Besar RT 01/RW 01 (Contoh Alamat)',
    '0813-4455-6608', 'Buka setiap hari (pemesanan H-2)', 2017, true, true,
    'Jasa katering nasi liwet tampah, tumpeng syukuran, dan snack box untuk rapat, arisan, serta acara desa.',
    'Menyajikan cita rasa Sunda autentik dengan bahan segar pasar desa dan penyajian tampah bambu estetik. Cocok untuk kegiatan instansi, pengajian, ulang tahun, hingga jamuan tamu wisata desa.',
    '/images/produk-anyaman-bambu.jpg', array['Terima Pesanan', 'Acara & Rapat', 'Menu Tradisional'], 69, '2026-03-15T00:00:00Z'
  )
on conflict (id) do nothing;

-- 6c. Seed Products
insert into public.products (
  id, slug, umkm_id, name, category_slug, price, unit, stock_status, min_order,
  po_estimate_days, featured, active, short_description, description,
  highlights, images, wa_clicks_month, updated_at
)
values
  (
    'prod-01', 'gula-aren-cetak-asli-500g', 'umkm-01', 'Gula Aren Cetak Asli',
    'pertanian-olahan', 28000, 'pak 500 g', 'ada', 1, null, true, true,
    'Gula aren murni beraroma harum khas nira desa, dibungkus daun pisang kering.',
    'Gula aren cetak buatan Pawon Aren Galumpit diolah 100% dari nira pohon aren pilihan tanpa campuran gula pasir atau bahan pengawet. Teksturnya padat namun mudah diserut, menghasilkan rasa manis legit hangat untuk wedang, kopi susu, maupun bumbu masakan tradisional.',
    array[
      '100% nira aren murni tanpa campuran',
      'Dibungkus daun pisang kering ramah lingkungan',
      'Daya simpan hingga 6 bulan di wadah tertutup',
      'Cocok untuk rumah tangga maupun usaha kedai kopi'
    ],
    array['/images/produk-gula-aren.jpg', '/images/produk-beras-organik.jpg', '/images/produk-kopi-desa.jpg'],
    54, '2026-12-20T00:00:00Z'
  ),
  (
    'prod-02', 'nampan-anyaman-bambu-estetik', 'umkm-02', 'Nampan & Keranjang Anyaman Bambu',
    'kriya', 65000, 'set', 'ada', 1, null, true, true,
    'Set anyaman bambu halus buatan tangan, cocok untuk sajian meja atau hampers.',
    'Set anyaman bambu ini dikerjakan oleh perajin berpengalaman Dusun Sukamaju dengan teknik anyam rapat yang kuat. Melalui proses pengeringan alami dan finishing aman makanan sehingga tampilan tampak rapi, bersih, dan bernuansa earth-tone.',
    array[
      'Bambu pilihan yang telah dikeringkan & diasap alami',
      'Finishing halus tanpa serpihan tajam',
      'Ukuran ideal untuk sajian kue, buah, atau hampers',
      'Tersedia pemesanan ukuran custom untuk jumlah banyak'
    ],
    array['/images/produk-anyaman-bambu.jpg', '/images/produk-batik-ecoprint.jpg', '/images/hero-galumpit.jpg'],
    41, '2026-12-18T00:00:00Z'
  ),
  (
    'prod-03', 'kopi-robusta-lereng-galumpit-250g', 'umkm-03', 'Kopi Robusta Sangrai Galumpit',
    'kuliner', 42000, 'pouch 250 g', 'ada', 1, null, true, true,
    'Biji kopi robusta petik merah profil medium-dark dengan aroma cokelat dan karamel.',
    'Disangrai dalam skala kecil untuk menjaga kesegaran karakter rasa, Kopi Robusta Lereng Galumpit menghadirkan bodi tebal dengan aftertaste manis cokelat dan sedikit rempah. Cantumkan pilihan gilingan (biji utuh, halus tubruk, atau sedang) di catatan pembeli.',
    array[
      'Profil sangrai medium-dark, aroma kuat & seimbang',
      'Tersedia opsi biji utuh atau bubuk giling segar',
      'Kemasan kraft zipper ramah lingkungan dengan katup udara',
      'Nikmat disajikan hitam maupun kopi susu gula aren'
    ],
    array['/images/produk-kopi-desa.jpg', '/images/produk-gula-aren.jpg'],
    49, '2026-12-22T00:00:00Z'
  ),
  (
    'prod-04', 'keripik-pisang-kepok-original-200g', 'umkm-04', 'Keripik Pisang Kepok Renyah',
    'kuliner', 18000, 'kemasan 200 g', 'ada', 2, null, true, true,
    'Keripik pisang keemasan super renyah dengan rasa gurih manis alami.',
    'Dibuat dari pisang kepok matang pohon pilihan yang diiris tipis merata lalu digoreng renyah keemasan. Tanpa pewarna buatan maupun pemanis sintetis, pas untuk teman minum kopi atau buah tangan keluarga.',
    array[
      'Menggunakan pisang kepok lokal kualitas pilihan',
      'Varian: Original Gurih, Manis Karamel, dan Cokelat',
      'Tekstur renyah tahan lama dalam kemasan kedap udara',
      'Minimal pemesanan 2 kemasan (boleh campur rasa)'
    ],
    array['/images/produk-keripik-pisang.jpg', '/images/produk-kopi-desa.jpg'],
    37, '2026-12-19T00:00:00Z'
  ),
  (
    'prod-05', 'beras-organik-pulen-5kg', 'umkm-05', 'Beras Organik Pulen Galumpit',
    'pertanian-olahan', 85000, 'karung 5 kg', 'po', 1, 3, false, true,
    'Beras giling segar hasil panen petani lokal dengan tekstur pulen dan aroma wangi alami.',
    'Ditanam dengan sistem pertanian ramah lingkungan menggunakan pupuk organik kompos oleh anggota Gapoktan Tani Maju. Digiling sesuai pesanan (fresh mill) untuk menjaga nutrisi dan aroma beras saat dimasak.',
    array[
      'Bebas pemutih dan pewangi buatan',
      'Sistem giling segar (freshly milled) sesuai jadwal PO',
      'Estimasi penyiapan 2–3 hari kerja',
      'Melayani kebutuhan rumah tangga & pesanan rutin'
    ],
    array['/images/produk-beras-organik.jpg', '/images/hero-galumpit.jpg'],
    28, '2026-12-16T00:00:00Z'
  ),
  (
    'prod-06', 'selendang-ecoprint-daun-alam', 'umkm-06', 'Selendang Ecoprint Motif Daun',
    'kriya', 165000, 'helai', 'po', 1, 5, true, true,
    'Kain katun lembut bermotif daun alami edisi terbatas dengan nuansa hijau hutan & emas.',
    'Setiap selendang dibuat secara manual melalui proses mordanting alami, penataan daun segar, hingga pengukusan selama berjam-jam. Cocok dipadukan sebagai syal, outer ringan, atau hadiah eksklusif khas Desa Galumpit.',
    array[
      'Bahan katun primissima adem dan menyerap keringat',
      'Motif unik satu-satunya (handmade botanical print)',
      'Pewarna nabati alami bernuansa earth-tone elegan',
      'Pre-order 4–5 hari kerja untuk pemilihan warna khusus'
    ],
    array['/images/produk-batik-ecoprint.jpg', '/images/produk-anyaman-bambu.jpg'],
    44, '2026-12-21T00:00:00Z'
  ),
  (
    'prod-07', 'madu-hutan-murni-350ml', 'umkm-07', 'Madu Hutan Murni Galumpit',
    'pertanian-olahan', 95000, 'botol 350 ml', 'habis', 1, null, false, true,
    'Madu mentah murni bernuansa floral hangat dalam kemasan botol kaca higienis.',
    'Madu hutan hasil panen musiman tanpa proses pemanasan berlebih sehingga cita rasa dan khasiat alaminya tetap utuh. Saat ini stok panen sedang habis; silakan hubungi UMKM via halaman direktori untuk masuk daftar tunggu panen berikutnya.',
    array[
      '100% madu mentah tanpa campuran sirup gula',
      'Kemasan botol kaca tebal tersegel rapat',
      'Tersedia musiman mengikuti masa berbunga hutan'
    ],
    array['/images/produk-gula-aren.jpg', '/images/produk-beras-organik.jpg'],
    22, '2026-12-10T00:00:00Z'
  ),
  (
    'prod-08', 'paket-nasi-liwet-tampah-10-porsi', 'umkm-08', 'Paket Nasi Liwet Tampah (10 Porsi)',
    'jasa', 350000, 'tampah (10 porsi)', 'po', 1, 2, true, true,
    'Sajian nasi liwet Sunda lengkap di atas tampah bambu beralas daun pisang untuk acara Anda.',
    'Pilihan praktis dan berkesan untuk rapat desa, syukuran, arisan, maupun jamuan tamu. Satu tampah berisi nasi liwet rempah wangi, ayam goreng/bakar bumbu lengkuas, tahu-tempe bacem, ikan asin/balado, lalapan segar, dan sambal terasi dadakan.',
    array[
      'Penyajian higienis & cantik menggunakan tampah bambu',
      'Pemesanan minimal H-2 sebelum jadwal acara',
      'Dapat menyesuaikan tingkat kepedasan & pilihan lauk',
      'Tersedia layanan antar area desa & kecamatan sekitar'
    ],
    array['/images/produk-anyaman-bambu.jpg', '/images/produk-keripik-pisang.jpg'],
    62, '2026-12-23T00:00:00Z'
  ),
  (
    'prod-09', 'gula-semut-aren-organik-250g', 'umkm-01', 'Gula Semut Aren Organik',
    'pertanian-olahan', 25000, 'pouch 250 g', 'ada', 1, null, false, true,
    'Gula aren bubuk halus mudah larut, praktis untuk seduhan kopi, teh, dan kue.',
    'Versi kristal halus dari gula aren cetak Pawon Aren Galumpit yang dikeringkan perlahan lalu diayak halus. Mudah larut baik di minuman hangat maupun dingin dengan kadar aroma nira yang lembut.',
    array[
      'Praktis ditakar dan cepat larut',
      'Kemasan standing pouch dengan klip rapat',
      'Cocok untuk gaya hidup sehat & pemanis alami'
    ],
    array['/images/produk-gula-aren.jpg', '/images/produk-kopi-desa.jpg'],
    32, '2026-12-17T00:00:00Z'
  ),
  (
    'prod-10', 'paket-hampers-besek-bambu-kosong', 'umkm-02', 'Besek Bambu Hantaran (Isi 5)',
    'kriya', 45000, 'paket 5 pcs', 'ada', 2, null, false, true,
    'Besek bambu anyam rapi untuk kemasan bingkisan lebaran, katering, atau oleh-oleh.',
    'Solusi kemasan estetik dan bebas plastik untuk pelaku usaha kuliner maupun kebutuhan acara keluarga. Terbuat dari bilah bambu pilihan berukuran 18×18 cm lengkap dengan tutup presisi.',
    array[
      'Ukuran 18 × 18 × 8 cm, tutup presisi',
      'Ramah lingkungan & dapat digunakan ulang',
      'Harga lebih hemat untuk pembelian jumlah acara'
    ],
    array['/images/produk-anyaman-bambu.jpg', '/images/produk-batik-ecoprint.jpg'],
    23, '2026-12-14T00:00:00Z'
  )
on conflict (id) do nothing;

-- 6d. Seed Village Profile
insert into public.village_profile (
  id, name, tagline, district, regency, province, postal_code,
  coordinates, office_address, office_email, office_hours,
  hero_image, profile_image, summary, history_paragraphs,
  potential_highlights, vision, missions, hamlets, officials,
  kkn_attribution, data_notice
)
values (
  1,
  'Desa Galumpit',
  'Harmoni Alam, Karya Warga, dan Ekonomi Lokal yang Tumbuh Bersama',
  'Kecamatan (Sesuaikan Data Resmi)',
  'Kabupaten (Sesuaikan Data Resmi)',
  'Jawa Barat',
  '41xxx',
  '{"lat": -6.3227, "lng": 107.3046, "label": "Ilustrasi Lokasi — Perbarui koordinat resmi Desa Galumpit di Supabase/profil"}'::jsonb,
  'Jl. Raya Desa Galumpit No. 01, Balai Desa Galumpit (Contoh Alamat)',
  'pemdes.galumpit@contoh-desa.id',
  'Senin–Jumat, 08.00–15.00 WIB',
  '/images/hero-galumpit.jpg',
  '/images/hero-galumpit.jpg',
  'Desa Galumpit merupakan kawasan pedesaan asri yang bertumpu pada kekuatan pertanian, olahan pangan rumahan, kerajinan bambu dan tekstil botani, serta semangat gotong royong warganya.',
  '[
    "Seiring berjalannya waktu, masyarakat Desa Galumpit menjaga tradisi bertani dan berkarya dari sumber daya alam sekitar secara turun-temurun. Perpaduan lahan produktif yang hijau dengan keterampilan rumah tangga melahirkan beragam produk khas bernilai ekonomi tinggi.",
    "Melalui inisiatif digitalisasi bersama KKN Kelompok 32 UNSIKA, portal ini hadir sebagai jendela informasi resmi yang mempertemukan pelaku UMKM desa dengan calon pembeli secara lebih luas, transparan, dan mudah—cukup sekali klik menuju WhatsApp pemilik usaha.",
    "Harapannya, keberadaan sentra digital ini tidak hanya memperkenalkan cita rasa dan karya asli warga, tetapi juga memperkuat pendataan potensi desa agar dapat terus dikembangkan bersama pemerintah desa dan generasi muda."
  ]'::jsonb,
  '[
    {"label": "Dusun Binaan", "value": "3", "note": "Krajan, Sukamaju, dan Cibogo (data ilustrasi)"},
    {"label": "Sektor Utama", "value": "4", "note": "Kuliner, Kriya, Pertanian/Olahan, dan Jasa"},
    {"label": "UMKM Terdata", "value": "8+", "note": "Siap bertambah melalui panel admin desa"},
    {"label": "Akses Pesan", "value": "1 Klik", "note": "Langsung terhubung ke WhatsApp pelaku usaha"}
  ]'::jsonb,
  'Mewujudkan Desa Galumpit yang mandiri, berdaya saing melalui penguatan UMKM lokal berbasis kearifan alam, serta adaptif terhadap layanan informasi digital.',
  '[
    "Mendokumentasikan dan mempromosikan produk unggulan warga lintas dusun dalam satu portal terbuka.",
    "Mempermudah akses pemesanan langsung ke pelaku UMKM melalui komunikasi WhatsApp yang aman dan terstruktur.",
    "Mendorong peningkatan kualitas kemasan, literasi digital, dan keberlanjutan ekonomi kreatif desa.",
    "Menyediakan fondasi data terpadu yang siap diintegrasikan dengan pemerintah desa secara berkelanjutan."
  ]'::jsonb,
  '[
    {"name": "Dusun 01 — Krajan", "specialty": "Pusat pemerintahan desa, kuliner rumahan, gula aren, dan layanan katering acara.", "householdsNote": "Sentra Layanan & Kuliner"},
    {"name": "Dusun 02 — Sukamaju", "specialty": "Lumbung pangan pertanian organik dan kelompok perajin anyaman bambu.", "householdsNote": "Sentra Tani & Bambu"},
    {"name": "Dusun 03 — Cibogo", "specialty": "Pengolahan kopi lereng, madu hutan musiman, serta kerajinan kain ecoprint.", "householdsNote": "Sentra Perkebunan & Kriya"}
  ]'::jsonb,
  '[
    {"id": "off-1", "name": "Bapak Kepala Desa Galumpit", "role": "Kepala Desa", "unit": "Pemerintahan Desa", "phone": "0812-0000-0001", "whatsappNumber": "081200000001", "officeHours": "Senin–Jumat, 08.00–15.00 WIB"},
    {"id": "off-2", "name": "Sekretaris Desa Galumpit", "role": "Sekretaris Desa", "unit": "Administrasi & Data", "phone": "0812-0000-0002", "whatsappNumber": "081200000002", "officeHours": "Senin–Jumat, 08.00–15.00 WIB"},
    {"id": "off-3", "name": "Kaur Perencanaan & UMKM", "role": "Koordinator Ekonomi Lokal", "unit": "Pemberdayaan UMKM", "phone": "0812-0000-0003", "whatsappNumber": "081200000003", "officeHours": "Senin–Sabtu, 08.30–14.30 WIB"}
  ]'::jsonb,
  'Dikembangkan bersama KKN Kelompok 32 UNSIKA',
  'Catatan: Sebagian angka wilayah, alamat rinci, dan nomor kontak pada tampilan awal ini adalah data contoh (mock) agar aplikasi siap dijalankan. Silakan perbarui melalui data resmi desa atau panel admin.'
)
on conflict (id) do nothing;

-- 6e. Seed WA Settings
insert into public.wa_settings (
  id, default_admin_number, greeting_header, closing_footer, include_product_link, auto_track_click
)
values (
  1,
  '6281200000000',
  'Halo, saya ingin memesan produk dari Portal Sentra UMKM Desa Galumpit.',
  'Mohon konfirmasi ketersediaan stok dan pengiriman. Terima kasih.',
  true,
  true
)
on conflict (id) do nothing;
