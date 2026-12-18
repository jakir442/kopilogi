import { Skeleton } from "@/components/ui/skeleton";

import {
  BranchCardSkeleton,
  FaqItemSkeleton,
  SkeletonLines,
  SkeletonRoot,
  StatCardSkeleton,
} from "./skeleton-kit";

/** FAQ — mengikuti FaqPageView: nav, hero + pencarian, kategori, daftar pertanyaan. */
export function FaqSkeleton() {
  return (
    <SkeletonRoot tone="light" label="Memuat pertanyaan umum" className="min-h-screen bg-[#f8f6f2]">
      <div className="border-b border-black/[0.06] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-xl" />
            <Skeleton className="h-5 w-28" />
          </div>
          <Skeleton className="h-11 w-11 rounded-full sm:w-48" />
        </div>
      </div>

      <section className="px-5 pb-12 pt-16 sm:pb-16 sm:pt-24">
        <div className="mx-auto flex max-w-xl flex-col items-center">
          <Skeleton className="size-14 rounded-2xl" />
          <Skeleton className="mt-6 h-3 w-44" />
          <Skeleton className="mt-4 h-10 w-72 max-w-full sm:h-12 sm:w-96" />
          <SkeletonLines lines={2} className="mt-5 w-full max-w-md" />
          <Skeleton className="mt-9 h-14 w-full rounded-2xl" />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
        <div className="mb-9 flex flex-wrap justify-center gap-2">
          {[72, 96, 84, 104, 80].map((width, index) => (
            <Skeleton key={index} className="h-10 rounded-full" style={{ width }} />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <FaqItemSkeleton key={index} />
          ))}
        </div>
      </section>
    </SkeletonRoot>
  );
}

/** Tentang kami — top bar, hero dua kolom, statistik, daftar cabang. */
export function AboutSkeleton() {
  return (
    <SkeletonRoot tone="light" label="Memuat halaman tentang kami" className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12">
        <Skeleton className="h-11 w-44 rounded-full" />

        <section className="grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-20">
          <div>
            <Skeleton className="h-3 w-36" />
            <Skeleton className="mt-5 h-12 w-full max-w-xl sm:h-14" />
            <Skeleton className="mt-3 h-12 w-4/5 max-w-lg sm:h-14" />
            <SkeletonLines lines={4} className="mt-8 max-w-xl" />
            <div className="mt-8 flex gap-3">
              <Skeleton className="h-12 w-40 rounded-full" />
              <Skeleton className="h-12 w-32 rounded-full" />
            </div>
          </div>
          <div className="mx-auto w-full max-w-sm">
            <Skeleton className="aspect-square w-full rounded-full" />
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <StatCardSkeleton key={index} tone="light" />
          ))}
        </section>

        <section className="py-16 lg:py-24">
          <Skeleton className="h-8 w-64" />
          <SkeletonLines lines={2} className="mt-4 max-w-lg" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <BranchCardSkeleton key={index} tone="light" />
            ))}
          </div>
        </section>
      </div>
    </SkeletonRoot>
  );
}
