"use client";

import { useLayoutEffect } from "react";

export function HomeScrollReset() {
  useLayoutEffect(() => {
    // Cegah browser memulihkan posisi scroll lama pada navigasi ini.
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    const scrollToTop = () => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    };

    scrollToTop();

    // Ulangi setelah browser menyelesaikan proses render dan layout.
    const firstFrame = window.requestAnimationFrame(() => {
      scrollToTop();

      window.requestAnimationFrame(scrollToTop);
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  return null;
}
