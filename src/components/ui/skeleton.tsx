import { cn } from "@/lib/utils";

/**
 * Placeholder konten. Shimmer lembut; warnanya mengikuti variabel
 * --kl-skeleton-base / --kl-skeleton-shine (lihat kelas .kl-tone-* di
 * globals.css) dan otomatis statis saat prefers-reduced-motion aktif.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="skeleton" className={cn("kl-skeleton rounded-md", className)} {...props} />
  );
}

export { Skeleton };
