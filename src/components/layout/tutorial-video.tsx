"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PlayCircle, X } from "lucide-react";

const YOUTUBE_VIDEO_ID = "wvuL93Y83Gk";

export function TutorialVideo() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-24 right-5 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="tutorial-panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            aria-label="Video tutorial Kopilogi Kita"
            className="mb-4 w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl sm:w-[420px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-black/5 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#35251E]">Panduan Kopilogi Kita</p>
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

            {/* Video */}
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&rel=0`}
                title="Tutorial penggunaan website Kopilogi Kita"
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            {/* Description */}
            <div className="px-4 py-3">
              <p className="text-xs leading-relaxed text-neutral-600">
                Pelajari cara menjelajahi menu, melihat informasi cabang, dan menggunakan fitur yang
                tersedia di Kopilogi Kita.
              </p>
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
