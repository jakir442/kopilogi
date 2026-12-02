import Link from "next/link";
import { Coffee, Home, LayoutDashboard } from "lucide-react";
import { auth } from "@/auth";
import { getAdminBranchAccess } from "@/lib/auth/branch-access";

export default async function NotFound() {
  const session = await auth();
  const role = session?.user?.role;

  let destination = "/";
  let destinationLabel = "Kembali ke Beranda";
  let isDashboard = false;

  if (role === "admin") {
    const access = await getAdminBranchAccess();
    const branchSlug = access.branch?.slug;

    if (branchSlug) {
      destination = `/admin/${branchSlug}`;
      destinationLabel = "Kembali ke Dashboard";
      isDashboard = true;
    }
  } else if (role === "super_admin") {
    destination = "/admin/super-admin";
    destinationLabel = "Kembali ke Dashboard";
    isDashboard = true;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#171918] px-6 py-16 text-[#F5F1E8]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D9A441]/[0.06] blur-[100px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#171918_75%)]" />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-xl text-center">
        {/* Brand */}
        <Link
          href="/"
          className="mb-12 inline-flex items-center gap-3 transition-opacity hover:opacity-80"
          aria-label="Kembali ke beranda Kopilogi Kita"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D9A441]/30 bg-[#D9A441]/10">
            <Coffee className="h-5 w-5 text-[#D9A441]" />
          </span>

          <span className="text-lg font-semibold tracking-wide">
            Kopilogi <span className="text-[#D9A441]">Kita.</span>
          </span>
        </Link>

        {/* 404 illustration */}
        <div className="relative mb-6">
          <p className="select-none text-[clamp(7rem,25vw,12rem)] font-black leading-none tracking-tighter text-[#D9A441]/10">
            404
          </p>

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#D9A441]/25 bg-[#222522] shadow-2xl shadow-black/20">
              <Coffee className="h-9 w-9 text-[#D9A441]" />
            </div>
          </div>
        </div>

        {/* Message */}
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#D9A441]">
          Halaman Tidak Ditemukan
        </p>

        <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          Sepertinya kamu
          <br />
          <span className="text-[#D9A441]">Salah Jalan.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-white/55 sm:text-base">
          Halaman yang kamu cari mungkin sudah dipindahkan, tidak tersedia, atau alamat yang kamu
          masukkan kurang tepat.
        </p>

        {/* Role-based action */}
        <div className="mt-9 flex justify-center">
          <Link
            href={destination}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-6 py-3 text-sm font-bold text-[#171918] transition-all hover:bg-[#E7B957] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171918]"
          >
            {isDashboard ? <LayoutDashboard className="h-4 w-4" /> : <Home className="h-4 w-4" />}
            {destinationLabel}
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-14 text-xs tracking-wide text-white/30">
          © {new Date().getFullYear()} Kopilogi Kita. Dibuat dengan sepenuh hati.
        </p>
      </section>
    </main>
  );
}
