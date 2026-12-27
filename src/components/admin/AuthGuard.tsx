"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import {
  ArrowLeft,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { BrandMark } from "@/components/ui/BrandMark";

export interface AdminAuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isPreviewMode: boolean;
  signOut: () => Promise<void>;
  openLogin: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue>({
  user: null,
  isAuthenticated: false,
  isPreviewMode: true,
  signOut: async () => {},
  openLogin: () => {},
});

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

interface AuthGuardProps {
  children: ReactNode;
}

/**
 * Auth Guard terintegrasi dengan Supabase Auth + fallback aman Mode Pratinjau Mock.
 * - Jika env Supabase aktif & belum login, menampilkan form login Supabase Auth
 *   (`supabase.auth.signInWithPassword`) dengan opsi aman masuk ke pratinjau lokal.
 * - Di database, RLS memastikan operasi INSERT / UPDATE / DELETE tetap ditolak
 *   bila tidak ada session `authenticated` yang valid.
 */
export function AuthGuard({ children }: AuthGuardProps) {
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [previewUnlocked, setPreviewUnlocked] = useState(!isSupabaseConfigured);
  const [forceLoginScreen, setForceLoginScreen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.session?.user ?? null);
        setCheckingSession(false);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setCheckingSession(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      if (session?.user) {
        setForceLoginScreen(false);
        setPreviewUnlocked(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setPreviewUnlocked(true);
      setForceLoginScreen(false);
      return;
    }

    if (!email.trim() || !password) {
      setAuthError("Email dan kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError(
          error.message.includes("Invalid login credentials")
            ? "Email atau kata sandi salah. Pastikan akun admin sudah dibuat di Supabase Authentication."
            : error.message
        );
        return;
      }

      setUser(data.user ?? null);
      setPassword("");
      setForceLoginScreen(false);
      setPreviewUnlocked(false);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Gagal masuk ke Supabase Auth."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    setPreviewUnlocked(false);
    setForceLoginScreen(true);
  };

  const openLogin = () => {
    setAuthError(null);
    setForceLoginScreen(true);
  };

  const isAuthenticated = Boolean(user);
  const isPreviewMode = !isAuthenticated;
  const shouldShowLogin =
    forceLoginScreen || (isSupabaseConfigured && !user && !previewUnlocked);

  if (checkingSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-forest" />
        <p className="mt-3 text-sm font-medium text-muted">
          Memeriksa sesi admin Supabase...
        </p>
      </div>
    );
  }

  if (shouldShowLogin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-7 shadow-earth-lg sm:p-8">
          <div className="flex justify-center">
            <BrandMark subtitle="Akses Pengelola Desa" />
          </div>

          <div className="mt-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-soft text-forest">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-semibold text-forest-deep">
              Masuk Panel Admin
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {isSupabaseConfigured
                ? "Gunakan akun admin yang terdaftar di Supabase Authentication untuk mengelola data & mengunggah foto."
                : "Env Supabase belum diisi. Anda dapat langsung membuka pratinjau lokal."}
            </p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleLogin}>
            <div>
              <label
                htmlFor="admin-email"
                className="text-xs font-semibold uppercase tracking-wide text-muted"
              >
                Email Admin Desa
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required={isSupabaseConfigured}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@desa-galumpit.id"
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted/65 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="text-xs font-semibold uppercase tracking-wide text-muted"
              >
                Kata Sandi
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required={isSupabaseConfigured}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-muted/65 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-700"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-canvas transition-colors hover:bg-forest-deep disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-gold" />
                  Memverifikasi...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-gold" />
                  {isSupabaseConfigured ? "Masuk dengan Supabase Auth" : "Buka Mode Pratinjau"}
                </>
              )}
            </button>
          </form>

          {isSupabaseConfigured && (
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setPreviewUnlocked(true);
                setForceLoginScreen(false);
              }}
              className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-line bg-canvas px-5 py-2.5 text-xs font-semibold text-sage transition-colors hover:bg-sand hover:text-forest-deep"
            >
              Lanjutkan Tanpa Login (Pratinjau Lokal / Fallback Aman)
            </button>
          )}

          <div className="mt-5 rounded-2xl border border-gold/40 bg-gold-soft/75 p-3.5 text-xs leading-relaxed text-gold-deep">
            <p className="font-semibold">Info Keamanan RLS:</p>
            <p className="mt-1">
              Operasi tulis (tambah/edit/hapus &amp; upload foto) ke Supabase hanya
              diizinkan setelah login sesuai policy di{" "}
              <code className="rounded bg-surface/70 px-1 py-0.5 font-mono text-[11px]">
                docs/supabase_schema.sql
              </code>
              .
            </p>
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage hover:text-forest-deep"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminAuthContext.Provider
      value={{ user, isAuthenticated, isPreviewMode, signOut: handleSignOut, openLogin }}
    >
      <div className="min-h-screen bg-canvas">
        {/* Status Banner Auth */}
        <div
          className={`border-b px-4 py-2 text-xs ${
            isAuthenticated
              ? "border-emerald-200 bg-emerald-50/90 text-emerald-900"
              : "border-gold/40 bg-gold-soft/90 text-gold-deep"
          }`}
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              )}
              <span>
                {isAuthenticated ? (
                  <>
                    <strong>Sesi Admin Aktif:</strong> Login sebagai{" "}
                    <span className="font-mono">{user?.email}</span> — CRUD &amp; upload
                    foto tersimpan ke Supabase.
                  </>
                ) : isSupabaseConfigured ? (
                  <>
                    <strong>Mode Pratinjau (Belum Login):</strong> Data dibaca dari
                    Supabase/mock. Perubahan &amp; foto hanya disimpan sementara di state
                    lokal sampai Anda login.
                  </>
                ) : (
                  <>
                    <strong>Mode Data Mock Lokal:</strong> Isi{" "}
                    <code className="rounded bg-surface/70 px-1 py-0.5 font-mono text-[11px]">
                      .env.local
                    </code>{" "}
                    untuk mengaktifkan Supabase Auth, CRUD &amp; Storage.
                  </>
                )}
              </span>
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-3 py-1 text-[11px] font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
              >
                <LogOut className="h-3 w-3" />
                Keluar
              </button>
            ) : (
              <button
                type="button"
                onClick={openLogin}
                className="rounded-full border border-gold-deep/30 bg-surface/85 px-3 py-1 text-[11px] font-semibold text-gold-deep transition-colors hover:bg-surface"
              >
                {isSupabaseConfigured ? "Login Admin" : "Pratinjau Layar Login"}
              </button>
            )}
          </div>
        </div>

        {children}
      </div>
    </AdminAuthContext.Provider>
  );
}
