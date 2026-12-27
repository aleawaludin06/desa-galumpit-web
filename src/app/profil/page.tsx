import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Target,
  Users,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { fetchVillageProfile } from "@/lib/repository";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Profil Desa Galumpit",
  description:
    "Sejarah, potensi wilayah, visi-misi, lokasi, dan kontak perangkat Desa Galumpit.",
};

export default async function ProfilDesaPage() {
  const profileRes = await fetchVillageProfile();
  const profile = profileRes.data;
  const mapQueryUrl = `https://www.google.com/maps?q=${profile.coordinates.lat},${profile.coordinates.lng}`;

  return (
    <PublicShell>
      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-gold-soft px-3.5 py-1 text-xs font-semibold text-gold-deep">
              <Compass className="h-3.5 w-3.5" />
              Profil Wilayah &amp; Masyarakat
            </p>
            <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight text-forest-deep sm:text-4xl lg:text-5xl">
              {profile.name}
            </h1>
            <p className="mt-3 font-serif text-lg text-sage">
              {profile.tagline}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
              {profile.summary}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/umkm"
                className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-forest-deep"
              >
                Jelajahi Potensi UMKM
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#kontak-desa"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-sand"
              >
                Kontak Perangkat Desa
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-line bg-sand shadow-earth-lg">
              <Image
                src={profile.profileImage}
                alt="Suasana hijau Desa Galumpit"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/35 to-transparent p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                  {profile.province}
                </p>
                <p className="mt-0.5 text-sm font-medium text-canvas">
                  {profile.kknAttribution}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Highlight Stats */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {profile.potentialHighlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-line bg-surface p-5 shadow-earth"
            >
              <p className="font-serif text-3xl font-semibold text-forest-deep">
                {item.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">{item.label}</p>
              <p className="mt-1 text-xs text-muted">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sejarah & Narasi Potensi */}
      <section className="border-y border-line bg-sand/55 py-14">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Sejarah &amp; Cerita Desa
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep sm:text-3xl">
              Merawat Tradisi, Menggerakkan Potensi Lokal
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink/85 sm:text-base">
              {profile.historyParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-earth">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-forest-deep">
                    Sentra Potensi per Dusun
                  </h3>
                  <p className="text-xs text-muted">Ringkasan sebaran kegiatan warga</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {profile.hamlets.map((hamlet) => (
                  <div
                    key={hamlet.name}
                    className="rounded-2xl border border-line/80 bg-canvas p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-forest-deep">
                        {hamlet.name}
                      </p>
                      <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10.5px] font-semibold text-gold-deep">
                        {hamlet.householdsNote}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {hamlet.specialty}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl bg-forest p-7 text-canvas lg:col-span-5 sm:p-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/20 text-gold">
              <Target className="h-5 w-5" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Visi Desa
            </p>
            <blockquote className="mt-3 font-serif text-xl font-medium leading-relaxed text-canvas sm:text-2xl">
              “{profile.vision}”
            </blockquote>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-7 shadow-earth lg:col-span-7 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Misi Pembangunan &amp; Pemberdayaan
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep">
              Langkah Bersama Menuju Kemandirian
            </h2>
            <ul className="mt-5 space-y-3.5">
              {profile.missions.map((mission, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-ink/85 sm:text-base">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <span>{mission}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Lokasi & Kontak Perangkat Desa */}
      <section
        id="kontak-desa"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8"
      >
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Lokasi Card */}
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-earth lg:col-span-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Lokasi Kantor Desa
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep">
              Akses &amp; Jam Pelayanan
            </h2>

            <div className="mt-5 space-y-3.5 text-sm text-ink/85">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-deep" />
                <span>{profile.officeAddress}</span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-deep" />
                <span>{profile.officeHours}</span>
              </p>
              <p className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-deep" />
                <span className="break-all">{profile.officeEmail}</span>
              </p>
            </div>

            {/* Visual Map Illustration Card */}
            <div className="mt-6 rounded-2xl border border-line bg-sand/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-forest-deep">
                    Koordinat Peta (Ilustrasi)
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted">
                    {profile.coordinates.lat}, {profile.coordinates.lng}
                  </p>
                </div>
                <a
                  href={mapQueryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-forest px-3.5 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-forest-deep"
                >
                  Buka Maps
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
                {profile.coordinates.label}
              </p>
            </div>
          </div>

          {/* Officials Contacts */}
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-earth lg:col-span-7 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Pelayanan &amp; Informasi
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-forest-deep">
              Kontak Perangkat Desa
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {profile.officials.map((official) => {
                const waUrl = buildWhatsappUrl(
                  official.whatsappNumber,
                  `Halo ${official.role} Desa Galumpit, saya ingin menyampaikan pertanyaan melalui Portal Sentra UMKM & Profil Desa Galumpit.`
                );

                return (
                  <div
                    key={official.id}
                    className="flex flex-col rounded-2xl border border-line bg-canvas p-5"
                  >
                    <span className="inline-flex w-fit rounded-full bg-forest-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest-deep">
                      {official.unit}
                    </span>
                    <h3 className="mt-3 font-serif text-base font-semibold text-forest-deep">
                      {official.name}
                    </h3>
                    <p className="text-xs font-medium text-gold-deep">{official.role}</p>

                    <div className="mt-3 space-y-1 text-xs text-muted">
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-sage" />
                        {official.phone}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-sage" />
                        {official.officeHours}
                      </p>
                    </div>

                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full border border-forest/20 bg-surface px-3.5 py-2 text-xs font-semibold text-forest-deep transition-colors hover:bg-forest hover:text-canvas"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Hubungi WA
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Honest Mock Data Notice */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold-soft/75 px-4 py-3.5 text-xs leading-relaxed text-gold-deep">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{profile.dataNotice}</p>
        </div>
      </section>
    </PublicShell>
  );
}
