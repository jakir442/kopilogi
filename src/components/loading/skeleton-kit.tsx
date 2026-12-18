import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Tone mengikuti tema yang benar-benar dipakai website:
 * - light    : landing, FAQ, tentang kami, super admin
 * - dark     : Cabang 1 (Modern Futuristic)
 * - heritage : Cabang 2 (Traditional Heritage)
 * - cozy     : Cabang 4 (Contemporary Cozy)
 */
export type LoadingTone = "light" | "dark" | "heritage" | "cozy";

export const TONE_CLASS: Record<LoadingTone, string> = {
  light: "kl-tone-light",
  dark: "kl-tone-dark",
  heritage: "kl-tone-heritage",
  cozy: "kl-tone-cozy",
};

/** Permukaan kartu per tone (border + latar). */
export const CARD_SURFACE: Record<LoadingTone, string> = {
  light: "border-black/[0.06] bg-white",
  dark: "border-white/10 bg-white/[0.035]",
  heritage: "border-[#D9C6A8]/80 bg-[#FBF5EA]",
  cozy: "border-[#DED6C9] bg-white/80",
};

type SkeletonRootProps = {
  tone?: LoadingTone;
  /** Label untuk screen reader. */
  label?: string;
  className?: string;
  children: React.ReactNode;
};

/**
 * Pembungkus semua skeleton: mengatur warna shimmer dan memberi sinyal
 * ke teknologi bantu (satu status saja, bukan per elemen).
 */
export function SkeletonRoot({
  tone = "light",
  label = "Memuat konten",
  className,
  children,
}: SkeletonRootProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(TONE_CLASS[tone], className)}
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

const LINE_WIDTHS = ["100%", "94%", "62%", "80%", "48%"];

/** Beberapa baris teks dengan panjang bervariasi. */
export function SkeletonLines({
  lines = 3,
  className,
  lineClassName,
}: {
  lines?: number;
  className?: string;
  lineClassName?: string;
}) {
  return (
    <div className={cn("space-y-2.5", className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={cn("h-3.5", lineClassName)}
          style={{
            width: index === lines - 1 ? "62%" : LINE_WIDTHS[index % LINE_WIDTHS.length],
          }}
        />
      ))}
    </div>
  );
}

/** Kartu menu — rasio gambar 4/3 seperti MenuCard asli. */
export function MenuCardSkeleton({ tone = "light" }: { tone?: LoadingTone }) {
  return (
    <div className={cn("overflow-hidden rounded-[1.5rem] border", CARD_SURFACE[tone])}>
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <Skeleton className="h-5 w-3/5" />
          <Skeleton className="h-5 w-16" />
        </div>
        <SkeletonLines lines={2} />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function MenuGridSkeleton({
  count = 6,
  tone = "light",
  className,
}: {
  count?: number;
  tone?: LoadingTone;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }, (_, index) => (
        <MenuCardSkeleton key={index} tone={tone} />
      ))}
    </div>
  );
}

/** Kartu cabang / lokasi. */
export function BranchCardSkeleton({ tone = "light" }: { tone?: LoadingTone }) {
  return (
    <div className={cn("overflow-hidden rounded-3xl border", CARD_SURFACE[tone])}>
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-4 p-5 sm:p-6">
        <Skeleton className="h-6 w-2/3" />
        <SkeletonLines lines={2} />
        <div className="flex items-center justify-between gap-3 pt-1">
          <Skeleton className="h-7 w-28 rounded-full" />
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Kartu ulasan: avatar, nama, bintang, isi. */
export function ReviewCardSkeleton({ tone = "light" }: { tone?: LoadingTone }) {
  return (
    <div className={cn("rounded-2xl border p-5", CARD_SURFACE[tone])}>
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-32" />
          <div className="flex gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="size-3.5 rounded-sm" />
            ))}
          </div>
        </div>
      </div>
      <SkeletonLines lines={3} className="mt-4" />
    </div>
  );
}

/** Kartu statistik dashboard. */
export function StatCardSkeleton({ tone = "light" }: { tone?: LoadingTone }) {
  return (
    <div className={cn("rounded-2xl border p-4 sm:p-5", CARD_SURFACE[tone])}>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="size-9 rounded-xl" />
      </div>
      <Skeleton className="mt-5 h-8 w-20" />
      <Skeleton className="mt-3 h-3 w-32" />
    </div>
  );
}

/** Tabel admin: header + baris. */
export function TableSkeleton({
  rows = 6,
  columns = 4,
  tone = "light",
  className,
}: {
  rows?: number;
  columns?: number;
  tone?: LoadingTone;
  className?: string;
}) {
  const template = { gridTemplateColumns: `1.6fr repeat(${columns - 1}, minmax(0, 1fr))` };

  return (
    <div className={cn("overflow-hidden rounded-2xl border", CARD_SURFACE[tone], className)}>
      <div className="grid gap-4 border-b border-inherit px-4 py-3.5 sm:px-5" style={template}>
        {Array.from({ length: columns }, (_, index) => (
          <Skeleton key={index} className="h-3 w-3/4" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="grid items-center gap-4 border-b border-inherit px-4 py-4 last:border-b-0 sm:px-5"
          style={template}
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          {Array.from({ length: columns - 1 }, (_, col) => (
            <Skeleton key={col} className="h-3.5" style={{ width: `${55 + ((row + col) % 3) * 15}%` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Satu baris pertanyaan FAQ. */
export function FaqItemSkeleton({ tone = "light" }: { tone?: LoadingTone }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 rounded-2xl border p-5", CARD_SURFACE[tone])}>
      <Skeleton className="h-4 w-4/5 max-w-lg" />
      <Skeleton className="size-8 shrink-0 rounded-full" />
    </div>
  );
}
