"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "motion/react";
import { PlayCircle, X } from "lucide-react";

type Tutorial = {
  videoId: string;
  title: string;
  description: string;
};

const PUBLIC_TUTORIAL: Tutorial = {
  videoId: "wvuL93Y83Gk",
  title: "Panduan Kopilogi Kita",
  description:
    "Pelajari cara menjelajahi menu, melihat informasi cabang, dan menggunakan fitur yang tersedia di Kopilogi Kita.",
};

const TUTORIALS: Record<string, Tutorial> = {
  super_admin: {
    videoId: "XeGbh1kRaJY",
    title: "Panduan Super Admin",
    description: "Pelajari cara mengelola website Kopilogi Kita melalui dashboard superadmin.",
  },

  "cabang-1": {
    videoId: "yJjHhxLci6A",
    title: "Panduan Admin Cikuray",
    description: "Pelajari cara menggunakan dashboard admin dan mengelola konten Kopilogi Cikuray.",
  },

  "cabang-2": {
    videoId: "vMAmjTIjLBU",
    title: "Panduan Admin Waroeng Kopilogi",
    description: "Pelajari cara menggunakan dashboard admin dan mengelola konten Waroeng Kopilogi.",
  },

  "cabang-4": {
    videoId: "fq4BxEMmhNs",
    title: "Panduan Admin Kopilogi Tasik",
    description: "Pelajari cara menggunakan dashboard admin dan mengelola konten Kopilogi Tasik.",
  },
};

export function TutorialVideo() {
  const [isOpen, setIsOpen] = useState(false);

  const pathname = usePathname();
  const { data: session, status } = useSession();

  const role = session?.user?.role;

  const isAuthenticated = status === "authenticated";

  // Superadmin selalu menggunakan video 02,
  // termasuk saat membuka halaman cabang.
  const isSuperAdmin = isAuthenticated && role === "super_admin";

  // Deteksi halaman admin cabang.
  const branchMatch = pathname.match(/^\/admin\/(cabang-[1-4])(?:\/|$)/);

  const branchSlug = branchMatch?.[1];

  let tutorial = PUBLIC_TUTORIAL;

  if (isSuperAdmin) {
    tutorial = TUTORIALS.super_admin;
  } else if (isAuthenticated && role === "admin" && branchSlug && TUTORIALS[branchSlug]) {
    tutorial = TUTORIALS[branchSlug];
  }

  return (
    <div className="fixed bottom-24 right-5 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key={tutorial.videoId}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            aria-label={tutorial.title}
            className="mb-4 w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl sm:w-[420px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-black/5 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#35251E]">{tutorial.title}</p>

                <p className="mt-0.5 text-xs text-neutral-500">Tutorial penggunaan website</p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup video tutorial"
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
              >
                <X size={18} />
              </button>
            </div>

            {/* Video otomatis berganti ketika tutorial berubah */}
            <div className="aspect-video bg-black">
              <iframe
                key={tutorial.videoId}
                src={`https://www.youtube-nocookie.com/embed/${tutorial.videoId}?autoplay=1&rel=0`}
                title={tutorial.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            {/* Description */}
            <div className="px-4 py-3">
              <p className="text-xs leading-relaxed text-neutral-600">{tutorial.description}</p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <div className="flex justify-end">
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsOpen((previous) => !previous)}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Tutup tutorial" : "Buka video tutorial"}
          className="group flex items-center gap-2 rounded-full bg-[#4A3025] px-4 py-3 text-sm font-medium text-white shadow-lg shadow-black/15 transition-colors hover:bg-[#35251E]"
        >
          {isOpen ? <X size={19} /> : <PlayCircle size={20} />}

          <span>{isOpen ? "Tutup Tutorial" : "Panduan Website"}</span>
        </motion.button>
      </div>
    </div>
  );
}
