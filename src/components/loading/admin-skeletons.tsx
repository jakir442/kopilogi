import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import {
  CARD_SURFACE,
  MenuGridSkeleton,
  SkeletonLines,
  SkeletonRoot,
  StatCardSkeleton,
  TableSkeleton,
  TONE_CLASS,
  type LoadingTone,
} from "./skeleton-kit";

/**
 * Konfigurasi shell per dashboard — warna diambil dari dashboard aslinya.
 * `asideTone` memisahkan warna shimmer sidebar (super admin: sidebar gelap,
 * konten terang).
 */
const SHELL: Record<
  LoadingTone,
  { page: string; aside: string; header: string; asideTone: LoadingTone }
> = {
  dark: {
    page: "bg-[#101112]",
    aside: "border-white/[0.085] bg-[#151617]",
    header: "border-white/[0.08] bg-[#101112]",
    asideTone: "dark",
  },
  heritage: {
    page: "bg-[#F5F0E7]",
    aside: "border-[#E4D8C6] bg-[#FBF6EC]",
    header: "border-[#E4D8C6] bg-[#F5F0E7]",
    asideTone: "heritage",
  },
  cozy: {
    page: "bg-[#F4F3EF]",
    aside: "border-black/[0.06] bg-white",
    header: "border-black/[0.06] bg-[#F4F3EF]",
    asideTone: "cozy",
  },
  light: {
    page: "bg-[#f6f5f2]",
    aside: "border-transparent bg-[#1b1916]",
    header: "border-black/[0.06] bg-[#f6f5f2]",
    asideTone: "dark",
  },
};

function SidebarSkeleton({ tone }: { tone: LoadingTone }) {
  const shell = SHELL[tone];

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 hidden w-[264px] flex-col gap-6 border-r p-5 lg:flex",
        TONE_CLASS[shell.asideTone],
        shell.aside,
      )}
    >
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full rounded-lg" />
        ))}
      </div>
      <Skeleton className="mt-auto h-14 w-full rounded-xl" />
    </aside>
  );
}

/**
 * Dashboard admin: sidebar, header, banner ringkasan, statistik, dan panel
 * daftar. Ringkas dan fungsional — tanpa animasi dekoratif.
 */
export function AdminDashboardSkeleton({ tone = "light" }: { tone?: LoadingTone }) {
  const shell = SHELL[tone];

  return (
    <SkeletonRoot
      tone={tone}
      label="Memuat dashboard"
      className={cn("min-h-screen", shell.page)}
    >
      <SidebarSkeleton tone={tone} />

      <div className="lg:pl-[264px] xl:pl-[278px]">
        <div
          className={cn(
            "sticky top-0 z-10 flex min-h-[72px] items-center justify-between gap-3 border-b px-4 py-3 sm:px-5 lg:px-7 xl:px-10",
            shell.header,
          )}
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-xl lg:hidden" />
            <Skeleton className="h-5 w-40" />
          </div>
          <Skeleton className="size-10 rounded-full" />
        </div>

        <div className="mx-auto w-full max-w-[1680px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
          <div className="space-y-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-9 w-72 max-w-full" />
            <SkeletonLines lines={1} className="max-w-md" />
          </div>

          <div className={cn("rounded-2xl border p-5 sm:p-7", CARD_SURFACE[tone])}>
            <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-4">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-8 w-3/4" />
                <SkeletonLines lines={2} />
                <div className="flex gap-3 pt-2">
                  <Skeleton className="h-11 w-40 rounded-lg" />
                  <Skeleton className="h-11 w-32 rounded-lg" />
                </div>
              </div>
              <Skeleton className="hidden h-40 w-full rounded-2xl xl:block" />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <StatCardSkeleton key={index} tone={tone} />
            ))}
          </div>

          <div className="grid gap-3.5 2xl:grid-cols-[1.1fr_0.9fr]">
            <TableSkeleton rows={5} columns={3} tone={tone} />
            <div className={cn("space-y-4 rounded-2xl border p-5", CARD_SURFACE[tone])}>
              <Skeleton className="h-5 w-40" />
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-xl" />
                  <SkeletonLines lines={2} className="flex-1" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SkeletonRoot>
  );
}

/** Super admin: statistik cabang + tabel admin. */
export function SuperAdminSkeleton() {
  const shell = SHELL.light;

  return (
    <SkeletonRoot
      tone="light"
      label="Memuat dashboard super admin"
      className={cn("min-h-screen", shell.page)}
    >
      <SidebarSkeleton tone="light" />

      <div className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-3">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-9 w-64 max-w-full" />
            </div>
            <Skeleton className="h-11 w-40 rounded-xl" />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <StatCardSkeleton key={index} tone="light" />
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className={cn("space-y-4 rounded-2xl border p-5", CARD_SURFACE.light)}>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <SkeletonLines lines={2} />
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            ))}
          </div>

          <TableSkeleton rows={6} columns={4} tone="light" />
        </div>
      </div>
    </SkeletonRoot>
  );
}

/** Kelola menu admin: judul, toolbar, grid kartu menu. */
export function AdminMenuSkeleton() {
  return (
    <SkeletonRoot tone="cozy" label="Memuat daftar menu" className="min-h-screen bg-[#f5f3ef]">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-9 w-56" />
          </div>
          <Skeleton className="h-11 w-36 rounded-xl" />
        </div>
        <div className="flex flex-wrap gap-3">
          <Skeleton className="h-11 w-full rounded-xl sm:max-w-xs" />
          <Skeleton className="h-11 w-28 rounded-xl" />
          <Skeleton className="h-11 w-28 rounded-xl" />
        </div>
        <MenuGridSkeleton count={6} tone="cozy" />
      </div>
    </SkeletonRoot>
  );
}
