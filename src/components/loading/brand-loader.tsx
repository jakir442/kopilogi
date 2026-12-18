import { cn } from "@/lib/utils";

type BrandLoaderProps = {
  /** Teks pendukung di bawah nama brand. */
  message?: string;
  /** Teks untuk screen reader. */
  srLabel?: string;
  className?: string;
};

/**
 * Loader brand Kopilogi Kita — murni CSS + SVG, tanpa JavaScript klien.
 *
 * Dipakai sebagai fallback `loading.tsx` sehingga tampil langsung dari HTML
 * server (streaming) dan hilang otomatis ketika konten siap. Tidak ada timer
 * atau delay buatan; hanya fade-in 120ms agar navigasi yang sangat cepat
 * tidak berkedip.
 */
export function BrandLoader({
  message = "Menyiapkan pengalaman terbaik untukmu...",
  srLabel = "Memuat halaman",
  className,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6",
        "bg-[#FAF6EF] text-[#2B1D14] dark:bg-[#15100D] dark:text-[#F4EADB]",
        className,
      )}
    >
      <span className="sr-only">{srLabel}</span>

      <div className="kl-appear flex flex-col items-center" aria-hidden="true">
        <div className="relative flex size-52 items-center justify-center sm:size-60">
          {/* Lingkaran crema — pendukung, bergerak sangat halus */}
          <div className="kl-glow absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(201,148,86,0.30),rgba(232,201,154,0.12)_45%,transparent_70%)]" />
          <div className="absolute inset-6 rounded-full border border-[#B9824A]/25 dark:border-[#E8C99A]/15" />

          <svg
            viewBox="0 0 160 140"
            className="kl-rise relative w-36 sm:w-40"
            fill="none"
            focusable="false"
          >
            {/* Uap */}
            <g
              className="stroke-[#B9824A] dark:stroke-[#E8C99A]"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <path
                className="kl-steam"
                style={{ animationDelay: "0s", animationDuration: "3s" }}
                d="M62 50c-9-8 8-14-1-25"
              />
              <path
                className="kl-steam"
                style={{ animationDelay: "0.7s", animationDuration: "3.4s" }}
                d="M80 46c9-9-8-15 1-28"
              />
              <path
                className="kl-steam"
                style={{ animationDelay: "1.4s", animationDuration: "2.8s" }}
                d="M98 50c-9-8 8-14-1-25"
              />
            </g>

            {/* Tatakan */}
            <ellipse
              cx="80"
              cy="124"
              rx="54"
              ry="8"
              className="fill-[#3B2416]/15 dark:fill-[#E8C99A]/15"
            />

            {/* Gagang */}
            <path
              d="M121 74h6a13 13 0 0 1 0 26h-9"
              strokeWidth="6"
              strokeLinecap="round"
              className="stroke-[#3B2416] dark:stroke-[#E8C99A]"
            />

            {/* Badan cangkir */}
            <path
              d="M38 64h84v20c0 22-18 38-42 38S38 106 38 84z"
              className="fill-[#3B2416] dark:fill-[#E8C99A]"
            />
            <path
              d="M48 86c1 13 9 24 22 28"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-white/20 dark:stroke-[#15100D]/25"
            />

            {/* Permukaan kopi + crema */}
            <ellipse cx="80" cy="64" rx="42" ry="7" className="fill-[#B9824A]" />
            <ellipse
              cx="80"
              cy="64"
              rx="30"
              ry="4.5"
              className="kl-crema fill-[#E8C99A]"
            />
          </svg>
        </div>

        <p className="mt-2 text-xl font-semibold tracking-[0.18em] sm:text-2xl">
          Kopilogi Kita
        </p>
        <p className="mt-2 max-w-xs text-center text-sm leading-6 text-[#6B5646] dark:text-[#BFAE9A]">
          {message}
        </p>

        {/* Indeterminate — progres sebenarnya tidak diketahui */}
        <div className="mt-6 h-[3px] w-28 overflow-hidden rounded-full bg-[#B9824A]/20">
          <div className="kl-indeterminate-bar h-full w-1/3 rounded-full bg-[#B9824A]" />
        </div>
      </div>
    </div>
  );
}
