"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";

export type FinderOption = {
  id: string;
  mood: string;
  name: string;
  location: string;
  description: string;
  href: string;
  /** kelas border-color untuk garis aksen cabang, contoh: "border-cyan-400" */
  border: string;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function BranchFinder({ options }: { options: FinderOption[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = options.find((o) => o.id === activeId) ?? null;

  return (
    <div className="rounded-2xl border border-border/70 bg-background p-6 sm:p-8">
      <h3 id="branch-finder-title" className="text-xl font-bold tracking-tight">
        Cabang mana yang cocok untukmu?
      </h3>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        Pilih suasana yang sedang kamu cari.
      </p>

      <div
        role="group"
        aria-labelledby="branch-finder-title"
        className="mt-5 flex flex-wrap gap-2"
      >
        {options.map((option) => {
          const selected = option.id === activeId;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setActiveId(option.id)}
              className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition-colors ${focusRing} ${
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              {option.mood}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-6 min-h-28">
        {active ? (
          <div
            key={active.id}
            className={`animate-pop-in rounded-xl border-l-4 bg-muted/50 p-5 ${active.border}`}
          >
            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <MapPin className="size-3.5" aria-hidden="true" />
              {active.location}
            </p>
            <p className="mt-2 text-lg font-bold">{active.name}</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              {active.description}
            </p>
            <Link
              href={active.href}
              className={`group mt-4 inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-semibold text-primary ${focusRing}`}
            >
              Jelajahi {active.name}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        ) : (
          <p className="text-sm leading-7 text-muted-foreground">
            Rekomendasi cabang akan muncul di sini setelah kamu memilih
            suasana.
          </p>
        )}
      </div>
    </div>
  );
}
