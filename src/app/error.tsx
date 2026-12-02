"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Clock3,
  RefreshCw,
  Wifi,
} from "lucide-react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[App Error]", {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  const referenceCode = error.digest;

  return (
    <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden px-5 py-14 sm:px-8">
      {/* Decorative background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 size-72 -translate-x-1/2 rounded-full bg-destructive/[0.04] blur-3xl sm:size-96" />
        <div className="absolute bottom-0 right-0 size-64 rounded-full bg-primary/[0.04] blur-3xl" />
      </div>

      <section className="relative w-full max-w-xl">
        {/* Status */}
        <div className="mb-7 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-destructive/20 bg-destructive/10 px-3.5 py-2">
            <span className="size-2 rounded-full bg-destructive" />
            <span className="text-xs font-semibold tracking-wide text-destructive">
              Gangguan sementara
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-red-500/40 bg-red-500/10 px-4 py-2.5">
            <span className="font-mono text-lg font-extrabold leading-none text-red-600 dark:text-red-400">
              500
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
              Server Error
            </span>
          </div>
        </div>

        {/* Main card */}
        <div className="rounded-3xl border border-border/70 bg-card/90 p-6 shadow-xl shadow-black/[0.03] backdrop-blur-sm sm:p-10">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-destructive/10 bg-destructive/[0.07] text-destructive">
            <AlertTriangle aria-hidden="true" className="size-8" />
          </div>

          <div className="mt-7 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Terjadi kendala
            </p>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Halaman belum dapat ditampilkan
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
              Kami belum dapat memproses permintaan kamu saat ini. Hal ini dapat terjadi karena
              gangguan layanan atau koneksi ke sistem. Silakan coba kembali beberapa saat lagi.
            </p>
          </div>

          {/* Possible causes */}
          <div className="mt-8 rounded-2xl border border-border/70 bg-muted/30 p-4 sm:p-5">
            <p className="mb-4 text-sm font-semibold text-foreground">Yang bisa kamu periksa</p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground">
                  <Wifi aria-hidden="true" className="size-[18px]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Koneksi internet</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                    Pastikan koneksi internet kamu berfungsi dengan baik.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground">
                  <Clock3 aria-hidden="true" className="size-[18px]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Layanan sedang mengalami kendala
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                    Jika koneksi kamu normal, layanan mungkin sedang tidak dapat dijangkau. Coba
                    lagi setelah beberapa saat.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Reference code */}
          {referenceCode ? (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-border/60 px-4 py-3.5">
              <CircleHelp
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Kode referensi untuk bantuan</p>
                <p className="mt-1 break-all font-mono text-sm font-medium text-foreground">
                  {referenceCode}
                </p>
              </div>
            </div>
          ) : null}

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Coba Lagi
              <ArrowRight aria-hidden="true" className="ml-1 size-4" />
            </button>

            <Link
              href="/"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Kembali ke Beranda
            </Link>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 border-t border-border/60 pt-5 text-center">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <p className="text-xs leading-5 text-muted-foreground">
              Data akun kamu tidak otomatis terhapus akibat kendala ini.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Jika masalah terus berulang, hubungi pengelola Kopilogi Kita dan sertakan kode referensi
          di atas.
        </p>
      </section>
    </main>
  );
}
