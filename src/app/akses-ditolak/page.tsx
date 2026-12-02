import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { getAdminBranchAccess } from "@/lib/auth/branch-access";
import {
  ArrowLeft,
  ArrowRight,
  Coffee,
  House,
  LockKeyhole,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "403 — Akses Ditolak | Kopilogi Kita",
  description: "Halaman ini hanya dapat diakses oleh pengguna dengan izin yang sesuai.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AksesDitolakPage() {
  const session = await auth();
  const role = session?.user?.role;

  const isAdmin = role === "admin";
  const isSuperAdmin = role === "super_admin";
  const isStaff = isAdmin || isSuperAdmin;

  // Tentukan tujuan berdasarkan role pengguna.
  let destination = "/login";
  let destinationLabel = "Masuk ke Akun";

  if (isAdmin) {
    const access = await getAdminBranchAccess();
    const branchSlug = access.branch?.slug;

    destination = branchSlug ? `/admin/${branchSlug}` : "/admin";
    destinationLabel = "Kembali ke Dashboard";
  } else if (isSuperAdmin) {
    destination = "/admin/super-admin";
    destinationLabel = "Kembali ke Dashboard";
  }

  const description = isAdmin
    ? "Halaman ini berada di luar wilayah akses akun Anda. Anda hanya dapat mengelola cabang yang telah ditetapkan untuk Anda."
    : isSuperAdmin
      ? "Halaman ini tidak dapat diakses. Silakan kembali ke dashboard untuk melanjutkan pengelolaan Kopilogi."
      : "Halaman ini khusus untuk pengelola Kopilogi. Silakan masuk ke akun Anda untuk mengakses area pengelolaan.";

  const eyebrow = isStaff ? "Protected Workspace" : "Restricted Area";

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#171918] px-5 py-12 text-[#F5F2EA] selection:bg-[#D9A441]/30">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-40 -top-40 size-[28rem] rounded-full bg-[#B88635]/10 blur-[120px]" />
        <div className="absolute -bottom-48 -right-32 size-[32rem] rounded-full bg-[#7B6543]/10 blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9A441]/40 to-transparent" />
      </div>

      <section className="w-full max-w-2xl">
        {/* Brand */}
        <div className="mb-10 flex items-center justify-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl border border-[#D9A441]/25 bg-[#D9A441]/10">
            <Coffee size={22} strokeWidth={1.6} className="text-[#E8BD6A]" />
          </div>

          <div>
            <p className="text-sm font-semibold tracking-[0.18em]">KOPILOGI</p>
            <p className="mt-0.5 text-[10px] tracking-[0.24em] text-white/40">
              Coffee · Food · Moments
            </p>
          </div>
        </div>

        {/* Error card */}
        <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.09] bg-white/[0.035] px-6 py-10 shadow-[0_30px_100px_rgba(0,0,0,0.3)] backdrop-blur-xl sm:px-12 sm:py-14">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#D9A441]/70 to-transparent" />

          {/* Status icon */}
          <div className="flex justify-center">
            <div className="relative flex size-24 items-center justify-center rounded-[1.8rem] border border-[#D9A441]/20 bg-gradient-to-br from-[#D9A441]/15 to-transparent">
              <div className="absolute inset-2 rounded-[1.3rem] border border-white/[0.06]" />

              {isStaff ? (
                <ShieldAlert size={38} strokeWidth={1.35} className="text-[#E8BD6A]" />
              ) : (
                <LockKeyhole size={36} strokeWidth={1.35} className="text-[#E8BD6A]" />
              )}

              <span className="absolute -bottom-2 -right-2 flex size-8 items-center justify-center rounded-full border-4 border-[#1C1E1D] bg-[#D9A441] text-[#171918]">
                <ShieldCheck size={15} strokeWidth={2.2} />
              </span>
            </div>
          </div>

          {/* Error heading */}
          <div className="mt-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D9A441]/20 bg-[#D9A441]/[0.07] px-3.5 py-1.5">
              <span className="size-1.5 rounded-full bg-[#E8BD6A]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8BD6A]">
                {eyebrow}
              </span>
            </div>

            <p className="text-[5.5rem] font-semibold leading-none tracking-[-0.09em] text-white/[0.08] sm:text-[7rem]">
              403
            </p>

            <h1 className="-mt-2 text-2xl font-semibold tracking-tight sm:text-4xl">
              Akses Tidak Diizinkan
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/55 sm:text-base">
              {description}
            </p>
          </div>

          {/* Security notice */}
          <div className="mt-8 flex gap-3 rounded-2xl border border-white/[0.07] bg-black/15 p-4 text-left">
            <ShieldCheck size={19} strokeWidth={1.7} className="mt-0.5 shrink-0 text-[#D9A441]" />

            <div>
              <p className="text-xs font-medium text-white/85">Akses dilindungi</p>
              <p className="mt-1 text-xs leading-5 text-white/45">
                Setiap area Kopilogi memiliki hak akses tersendiri untuk menjaga keamanan data dan
                operasional bisnis.
              </p>
            </div>
          </div>

          {/* Single action based on role */}
          <div className="mt-8">
            <Link
              href={destination}
              className="group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-semibold text-[#171918] transition duration-200 hover:bg-[#E9BB61] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9BB61] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171918]"
            >
              {isStaff ? (
                <House size={17} strokeWidth={1.8} />
              ) : (
                <ArrowLeft size={17} strokeWidth={1.8} />
              )}

              {destinationLabel}

              <ArrowRight
                size={16}
                className="ml-1 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          <p className="mt-8 text-center text-[11px] leading-5 text-white/30">
            Butuh bantuan? Hubungi pengelola Kopilogi untuk mendapatkan informasi mengenai hak akses
            akun Anda.
          </p>
        </div>

        {/* Footer */}
        <footer className="mt-7 flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
          <span className="text-[10px] font-medium tracking-[0.18em] text-white/35">
            KOPILOGI KITA
          </span>

          <span className="hidden size-1 rounded-full bg-white/20 sm:block" />

          <span className="text-[10px] tracking-wide text-white/30">
            Good coffee, better connections.
          </span>
        </footer>
      </section>
    </main>
  );
}
