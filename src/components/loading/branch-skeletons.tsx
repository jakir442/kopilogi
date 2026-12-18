import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import {
  CARD_SURFACE,
  MenuGridSkeleton,
  ReviewCardSkeleton,
  SkeletonLines,
  SkeletonRoot,
  type LoadingTone,
} from "./skeleton-kit";

type BranchTone = Exclude<LoadingTone, "light">;

/** Latar halaman landing cabang (sama dengan tema di BranchLandingPage). */
const LANDING_PAGE: Record<BranchTone, string> = {
  dark: "bg-[#1D1F20]",
  heritage: "bg-[#F3EBDD]",
  cozy: "bg-[#F4F3EF]",
};

/** Latar halaman detail menu (sama dengan tema di PublicMenuDetail). */
const DETAIL_PAGE: Record<BranchTone, string> = {
  dark: "bg-[#101211]",
  heritage: "bg-[#F4E9D5]",
  cozy: "bg-[#F5F0E8]",
};

const DIVIDER: Record<BranchTone, string> = {
  dark: "border-white/10",
  heritage: "border-[#D9C6A8]",
  cozy: "border-[#DED6C9]",
};

/**
 * Landing cabang: hero, bagian menu, ketersediaan meja, dan ulasan.
 * Hero Cabang 1 full-bleed; Cabang 2 dan 4 memakai komposisi dua kolom.
 */
export function BranchLandingSkeleton({ tone }: { tone: BranchTone }) {
  const isFullBleed = tone === "dark";

  return (
    <SkeletonRoot
      tone={tone}
      label="Memuat halaman cabang"
      className={cn("min-h-screen", LANDING_PAGE[tone])}
    >
      {isFullBleed ? (
        <section className="relative min-h-[88svh] sm:min-h-[92svh]">
          <div className="absolute inset-0 bg-[#151713]" />
          <div className="relative mx-auto flex min-h-[88svh] max-w-7xl flex-col justify-between px-5 pb-8 pt-24 sm:min-h-[92svh] sm:px-8 sm:pb-12 sm:pt-28 lg:px-12">
            <Skeleton className="h-11 w-44 rounded-full bg-[#34383B]/60" />
            <div className="max-w-4xl py-12">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="mt-6 h-12 w-full max-w-xl sm:h-16 lg:h-20" />
              <Skeleton className="mt-3 h-12 w-3/5 max-w-md sm:h-16 lg:h-20" />
              <SkeletonLines lines={2} className="mt-7 max-w-md" />
              <div className="mt-8 flex flex-wrap gap-3">
                <Skeleton className="h-12 w-44 rounded-full" />
                <Skeleton className="h-12 w-36 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-px w-full" />
          </div>
        </section>
      ) : (
        <section className="px-4 pb-12 pt-5 sm:px-8 sm:pb-20 sm:pt-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className={cn("flex items-center justify-between border-b pb-5", DIVIDER[tone])}>
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-3 w-28" />
            </div>
            <div className="grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:py-16">
              <div>
                <Skeleton className="h-3 w-36" />
                <Skeleton className="mt-5 h-12 w-full max-w-md sm:h-16" />
                <Skeleton className="mt-3 h-12 w-3/5 max-w-sm sm:h-16" />
                <SkeletonLines lines={3} className="mt-7 max-w-md" />
                <div className="mt-8 flex flex-wrap gap-3">
                  <Skeleton className="h-12 w-44 rounded-full" />
                  <Skeleton className="h-12 w-36 rounded-full" />
                </div>
              </div>
              <Skeleton
                className={cn(
                  "aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/5]",
                  tone === "heritage" ? "rounded-none" : "rounded-[2rem]",
                )}
              />
            </div>
          </div>
        </section>
      )}

      <section className="px-4 pb-16 pt-4 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl space-y-16">
          <div>
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-4 h-9 w-64 max-w-full" />
            <MenuGridSkeleton count={6} tone={tone} className="mt-8" />
          </div>

          <div className={cn("rounded-3xl border p-5 sm:p-8", CARD_SURFACE[tone])}>
            <Skeleton className="h-7 w-52" />
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-20 rounded-xl" />
              ))}
            </div>
          </div>

          <div>
            <Skeleton className="h-8 w-56" />
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <ReviewCardSkeleton key={index} tone={tone} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </SkeletonRoot>
  );
}

/** Detail menu: gambar 4/4.5, info produk, lalu daftar ulasan. */
export function MenuDetailSkeleton({ tone }: { tone: BranchTone }) {
  return (
    <SkeletonRoot
      tone={tone}
      label="Memuat detail menu"
      className={cn("min-h-screen", DETAIL_PAGE[tone])}
    >
      <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12">
        <Skeleton className="h-11 w-40 rounded-full" />

        <div className="grid gap-10 py-12 md:grid-cols-2 md:items-center md:gap-16 md:py-20">
          <Skeleton className="aspect-[4/4.5] w-full rounded-3xl" />
          <div>
            <Skeleton className="h-3 w-32" />
            <Skeleton className="mt-5 h-12 w-4/5 sm:h-14" />
            <SkeletonLines lines={4} className="mt-7 max-w-xl" />
            <Skeleton className="mt-8 h-8 w-32" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Skeleton className="h-11 w-40 rounded-full" />
              <Skeleton className="h-11 w-32 rounded-full" />
            </div>
          </div>
        </div>

        <div className="pb-16">
          <Skeleton className="h-8 w-48" />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <ReviewCardSkeleton key={index} tone={tone} />
            ))}
          </div>
        </div>
      </div>
    </SkeletonRoot>
  );
}
