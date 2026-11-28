"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

type BackToHomeProps = {
  className?: string;
  label?: string;
  iconOnly?: boolean;
};

export function BackToHome({
  className,
  label = "Kembali ke beranda",
  iconOnly = false,
}: BackToHomeProps) {
  const router = useRouter();

  const handleBackToHome = () => {
    // Arahkan pelanggan ke beranda.
    router.push("/");

    // Pastikan posisi scroll kembali ke bagian paling atas.
    window.setTimeout(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }, 100);
  };

  return (
    <button type="button" onClick={handleBackToHome} aria-label={label} className={className}>
      <ArrowLeft className="size-4 shrink-0 transition-transform group-hover:-translate-x-1" />
      {!iconOnly && <span>{label}</span>}
    </button>
  );
}
