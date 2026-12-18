import { BrandLoader } from "@/components/loading/brand-loader";

/**
 * Fallback global. Next.js membungkus seluruh segmen di bawah root layout
 * dengan <Suspense>, sehingga loader ini ikut ter-stream pada initial
 * document load dan pada navigasi ke route yang belum punya loading.tsx
 * sendiri. Hilang otomatis ketika konten siap — tanpa timer.
 */
export default function RootLoading() {
  return <BrandLoader />;
}
