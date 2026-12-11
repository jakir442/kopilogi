"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Armchair,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Crown,
  Sparkles,
  Trees,
  Users,
  X,
  ArrowUpRight,
} from "lucide-react";
import type { TableArea, TableData, TableStatus } from "@/features/tables/types/table.types";

type AreaFilter = "all" | TableArea;
type Variant = "futuristic" | "heritage" | "cozy";
type Tone = { background: string; border: string; text: string; dot: string };
type Surface = { background: string; border: string; text: string; muted: string };
type CardStyle = Surface & {
  iconBackground: string;
  iconText: string;
  chipBackground: string;
  chipText: string;
};
type VipStyle = {
  background: string;
  border: string;
  text: string;
  muted: string;
  chipBackground: string;
  chipText: string;
  iconBackground: string;
  iconText: string;
};
type Shell = { color: string; image: string; size: string; border: string };

/** Warna pembeda tiap area (Indoor, Outdoor, VIP) pada satu cabang. */
type AreaStyle = {
  solid: string;
  solidText: string;
  soft: string;
  softText: string;
  border: string;
  gradient?: string;
};

type BranchTheme = {
  variant: Variant;
  headingFont: string;
  labelFont: string;
  ink: string;
  inkMuted: string;
  eyebrow: string;
  divider: string;
  accent: string;
  accentText: string;
  accentBorder: string;
  sectionBackground: string;
  sectionDivider: string;
  shell: Shell | null;
  panel: Surface;
  card: CardStyle;
  cardTop: string;
  vip: VipStyle;
  areas: Record<TableArea, AreaStyle>;
  status: Record<TableStatus, Tone>;
  track: string;
  counterActive: string;
  disabledBackground: string;
  disabledText: string;
};

const ITEMS_PER_PAGE = 4;
const MONO = 'var(--font-geist-mono), ui-monospace, "SFMono-Regular", Menlo, monospace';
const SERIF = 'Georgia, "Times New Roman", "Noto Serif", serif';

/** Urutan tampil: Indoor dulu, lalu Outdoor, terakhir VIP. */
const AREA_ORDER: TableArea[] = ["indoor", "outdoor", "vip"];

const AREA_LABELS: Record<TableArea, string> = { indoor: "Indoor", outdoor: "Outdoor", vip: "VIP" };

const AREA_ICONS: Record<TableArea, LucideIcon> = {
  indoor: Armchair,
  outdoor: Trees,
  vip: Crown,
};

const AREA_TAGLINES: Record<TableArea, string> = {
  indoor: "Ruang dalam yang sejuk dan nyaman",
  outdoor: "Udara terbuka untuk suasana santai",
  vip: "Ruang eksklusif yang lebih privat",
};

const STATUS_LABELS: Record<TableStatus, string> = {
  available: "Tersedia",
  occupied: "Terisi",
  reserved: "Dipesan",
  maintenance: "Pemeliharaan",
};

const AREA_FILTERS: { value: AreaFilter; label: string }[] = [
  { value: "all", label: "Semua area" },
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
  { value: "vip", label: "VIP" },
];

const SUMMARY_ITEMS = [
  { key: "available", label: "Tersedia", description: "Siap digunakan", icon: CheckCircle2 },
  { key: "occupied", label: "Terisi", description: "Sedang digunakan", icon: Users },
  { key: "reserved", label: "Dipesan", description: "Sudah dipesan", icon: Clock3 },
] as const;

const tone = (background: string, border: string, text: string, dot: string): Tone => ({
  background,
  border,
  text,
  dot,
});

const areaRank = (area: TableArea) => {
  const index = AREA_ORDER.indexOf(area);
  return index === -1 ? AREA_ORDER.length : index;
};

const tableLabel = (table: TableData) => `${AREA_LABELS[table.area]} ${table.tableNumber}`;

/**
 * Tiap cabang memiliki palet, latar section, komponen kartu, dan bentuk layout berbeda.
 * Tiap area (Indoor, Outdoor, VIP) juga punya warna dan ikon sendiri di setiap cabang
 * supaya pelanggan mudah membedakannya.
 */
const BRANCH_THEMES: Record<string, BranchTheme> = {
  "cabang-1": {
    variant: "futuristic",
    headingFont: MONO,
    labelFont: MONO,

    ink: "#E7E9EA",
    inkMuted: "#A8B2AA",
    eyebrow: "#B8D96B",
    divider: "#424A41",

    accent: "#B8D96B",
    accentText: "#20251C",
    accentBorder: "#9FBE54",

    sectionBackground: "#1D1F20",
    sectionDivider: "#383E38",

    shell: {
      color: "#252A26",
      image:
        "radial-gradient(44rem 24rem at 92% -12%, #B8D96B16, transparent 62%), radial-gradient(32rem 20rem at -6% 112%, #789A5A12, transparent 62%), linear-gradient(#A8C28A0A 1px, transparent 1px), linear-gradient(90deg, #A8C28A0A 1px, transparent 1px)",
      size: "auto, auto, 44px 44px, 44px 44px",
      border: "#414A3F",
    },

    panel: { background: "#292E2A", border: "#424B40", text: "#E7E9EA", muted: "#A8B2AA" },

    card: {
      background: "#303630",
      border: "#465044",
      text: "#E7E9EA",
      muted: "#ADB7AD",
      iconBackground: "#3D4937",
      iconText: "#C4E58A",
      chipBackground: "#3A4435",
      chipText: "#D8E5CE",
    },

    cardTop: "",

    vip: {
      background: "linear-gradient(120deg, #39472F, #2B3229 72%)",
      border: "#9FBE54",
      text: "#F0F4E9",
      muted: "#C2D2B3",
      chipBackground: "#46583A",
      chipText: "#E1F1C9",
      iconBackground: "#B8D96B",
      iconText: "#20251C",
    },

    areas: {
      indoor: {
        solid: "#8DB4F0",
        solidText: "#16202E",
        soft: "#2A3646",
        softText: "#C6DAF8",
        border: "#4A6288",
      },
      outdoor: {
        solid: "#6FD0C0",
        solidText: "#10302B",
        soft: "#25403C",
        softText: "#BDEFE6",
        border: "#417A70",
      },
      vip: {
        solid: "#B8D96B",
        solidText: "#20251C",
        soft: "#3A4730",
        softText: "#DFF0B4",
        border: "#9FBE54",
      },
    },

    status: {
      available: tone("#29432D", "#527A4B", "#D3EFC4", "#8FCB73"),
      occupied: tone("#4B2929", "#8B4B48", "#FFD8D4", "#E77A70"),
      reserved: tone("#493B24", "#8B713D", "#F8E6B6", "#E0B650"),
      maintenance: tone("#353C37", "#58665A", "#D1D9D0", "#94A393"),
    },

    track: "#3B4439",
    counterActive: "#B8D96B30",
    disabledBackground: "#30362F",
    disabledText: "#788373",
  },

  "cabang-2": {
    variant: "heritage",
    headingFont: SERIF,
    labelFont: SERIF,
    ink: "#765239",
    inkMuted: "#8A6544",
    eyebrow: "#9D482C",
    divider: "#D9C6A8",
    accent: "#9D482C",
    accentText: "#FFFFFF",
    accentBorder: "#9D482C",
    sectionBackground: "#F5F0E7",
    sectionDivider: "#E2D5C0",
    shell: null,
    panel: { background: "#F5F0E7", border: "#D9C6A8", text: "#765239", muted: "#8A6544" },
    card: {
      background: "#FFFCF6",
      border: "#D9C6A8",
      text: "#765239",
      muted: "#8A6544",
      iconBackground: "#B99A72",
      iconText: "#FFF8ED",
      chipBackground: "#EDE4D6",
      chipText: "#765239",
    },
    cardTop: "",
    vip: {
      background: "linear-gradient(160deg, #F3E2C4, #FCF3E2)",
      border: "#9D482C",
      text: "#765239",
      muted: "#8A6544",
      chipBackground: "#9D482C",
      chipText: "#FFFFFF",
      iconBackground: "#9D482C",
      iconText: "#FFF8ED",
    },
    areas: {
      indoor: {
        solid: "#B08A5E",
        solidText: "#FFF8ED",
        soft: "#F1E4D0",
        softText: "#765239",
        border: "#D0B38A",
      },
      outdoor: {
        solid: "#7F9254",
        solidText: "#FFFFFF",
        soft: "#E6ECD4",
        softText: "#4F6030",
        border: "#A9B98A",
      },
      vip: {
        solid: "#9D482C",
        solidText: "#FFF8ED",
        soft: "#F3DDD2",
        softText: "#8A3A22",
        border: "#C98468",
      },
    },
    status: {
      available: tone("#E3EAD3", "#8EA06F", "#46602F", "#6B8A3E"),
      occupied: tone("#F5DFD4", "#C3836F", "#913F2D", "#B5472F"),
      reserved: tone("#F6E8C8", "#C9A25C", "#7F5A22", "#C08A2B"),
      maintenance: tone("#EDE2CF", "#C2A57D", "#8A6544", "#9B8160"),
    },
    track: "#E8D9BF",
    counterActive: "#9D482C1A",
    disabledBackground: "#EFE4D0",
    disabledText: "#A88A68",
  },

  "cabang-4": {
    variant: "cozy",
    headingFont: "inherit",
    labelFont: "inherit",
    ink: "#7A3E26",
    inkMuted: "#9A5A3D",
    eyebrow: "#B4563A",
    divider: "#F0DACA",
    accent: "#B85F3E",
    accentText: "#FFFFFF",
    accentBorder: "#A94F32",
    sectionBackground: "#FBF0E7",
    sectionDivider: "#F0DACA",
    shell: null,
    panel: { background: "#FCEDE0", border: "#EDCDB7", text: "#7A3E26", muted: "#9A5A3D" },
    card: {
      background: "#FFFAF5",
      border: "#F1D6C3",
      text: "#7A3E26",
      muted: "#9A5A3D",
      iconBackground: "#C9704A",
      iconText: "#FFF6EE",
      chipBackground: "#FCEDE0",
      chipText: "#8A4A30",
    },
    cardTop: "linear-gradient(145deg, #FDE4D2, #F6C4A5)",
    vip: {
      background: "linear-gradient(145deg, #CD7350, #A94F32)",
      border: "#A94F32",
      text: "#FFF8F2",
      muted: "#FBE2D0",
      chipBackground: "#FFFFFF2B",
      chipText: "#FFFFFF",
      iconBackground: "#FFF1E6",
      iconText: "#A94F32",
    },
    areas: {
      indoor: {
        solid: "#D98660",
        solidText: "#FFFFFF",
        soft: "#FDE4D2",
        softText: "#8A4A30",
        border: "#EFC1A6",
        gradient: "linear-gradient(145deg, #FDE4D2, #F6C4A5)",
      },
      outdoor: {
        solid: "#6F9E8D",
        solidText: "#FFFFFF",
        soft: "#DDEDE6",
        softText: "#35594C",
        border: "#AFCFC2",
        gradient: "linear-gradient(145deg, #E3F1EA, #BFDDCF)",
      },
      vip: {
        solid: "#A94F32",
        solidText: "#FFF8F2",
        soft: "#F6D3C3",
        softText: "#8A3A22",
        border: "#A94F32",
        gradient: "linear-gradient(145deg, #CD7350, #A94F32)",
      },
    },
    status: {
      available: tone("#E1EBD8", "#8FA980", "#3A5C31", "#5E8A55"),
      occupied: tone("#F8DCD2", "#CC8878", "#8F4034", "#C4574A"),
      reserved: tone("#F8E8CA", "#CBA062", "#85561F", "#C7882F"),
      maintenance: tone("#F4DDCB", "#CB9376", "#7A4A33", "#A8745A"),
    },
    track: "#F1D6C3",
    counterActive: "#FFFFFF66",
    disabledBackground: "#F7E3D4",
    disabledText: "#B98A72",
  },
};

type BranchSlug = string;

type BranchConcept = "modern-futuristic" | "traditional-heritage" | "contemporary-cozy" | string;

type TableAvailabilityProps = {
  tables: TableData[];
  branchSlug: BranchSlug;
  branchConcept?: BranchConcept;
};

function resolveBranchTheme(branchSlug: string, branchConcept?: string): BranchTheme {
  const slug = branchSlug.trim().toLowerCase();

  // Prioritas utama: slug cabang
  if (slug === "cabang-1" || slug.includes("cikuray")) {
    return BRANCH_THEMES["cabang-1"];
  }

  if (slug === "cabang-2" || slug.includes("waroeng") || slug.includes("warung")) {
    return BRANCH_THEMES["cabang-2"];
  }

  if (slug === "cabang-4" || slug.includes("tasik")) {
    return BRANCH_THEMES["cabang-4"];
  }

  // Fallback jika slug tidak dikenali
  if (branchConcept === "modern-futuristic") {
    return BRANCH_THEMES["cabang-1"];
  }

  if (branchConcept === "traditional-heritage") {
    return BRANCH_THEMES["cabang-2"];
  }

  if (branchConcept === "contemporary-cozy") {
    return BRANCH_THEMES["cabang-4"];
  }

  return BRANCH_THEMES["cabang-1"];
}

function toneStyle(t: Tone): CSSProperties {
  return { backgroundColor: t.background, borderColor: t.border, color: t.text };
}

function StatusPill({
  status,
  theme,
  className = "",
}: {
  status: TableStatus;
  theme: BranchTheme;
  className?: string;
}) {
  const t = theme.status[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] leading-4 font-bold sm:text-xs ${className}`}
      style={toneStyle(t)}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{
          backgroundColor: t.dot,
          boxShadow: theme.variant === "futuristic" ? `0 0 8px ${t.dot}55` : undefined,
        }}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}

function Seats({ count, color, shape }: { count: number; color: string; shape: string }) {
  const shown = Math.min(count, 8);
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1">
      {Array.from({ length: shown }, (_, index) => (
        <span key={index} className={`size-1.5 ${shape}`} style={{ backgroundColor: color }} />
      ))}
      {count > shown && (
        <span className="ml-0.5 text-[10px] font-bold" style={{ color }}>
          +{count - shown}
        </span>
      )}
    </span>
  );
}

function Ornament({ color }: { color: string }) {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3">
      <span className="h-px w-14" style={{ backgroundColor: color }} />
      <span className="size-1.5 rotate-45" style={{ backgroundColor: color }} />
      <span className="h-px w-14" style={{ backgroundColor: color }} />
    </div>
  );
}

function Ring({
  percent,
  color,
  track,
  children,
}: {
  percent: number;
  color: string;
  track: string;
  children: ReactNode;
}) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={radius} fill="none" stroke={track} strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

type Summary = { total: number; available: number; occupied: number; reserved: number };

function SummarySection({ theme, summary }: { theme: BranchTheme; summary: Summary }) {
  const pct = (value: number) => (summary.total ? Math.round((value / summary.total) * 100) : 0);
  const busy = pct(summary.occupied + summary.reserved);
  const p = theme.panel;

  if (theme.variant === "futuristic") {
    return (
      <div
        className="mt-8 rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: p.background,
          borderColor: p.border,
          color: p.text,
          boxShadow: "inset 0 1px 0 #FFFFFF",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold" style={{ color: p.muted, fontFamily: MONO }}>
            Komposisi {summary.total} meja
          </p>
          <p className="text-xs font-semibold" style={{ color: theme.eyebrow, fontFamily: MONO }}>
            {busy}% terpakai
          </p>
        </div>
        <div
          className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full"
          style={{ backgroundColor: theme.track }}
          role="img"
          aria-label={`Tersedia ${summary.available}, terisi ${summary.occupied}, dipesan ${summary.reserved}`}
        >
          {SUMMARY_ITEMS.map((item) => (
            <div
              key={item.key}
              style={{
                width: `${pct(summary[item.key])}%`,
                backgroundColor: theme.status[item.key].dot,
              }}
            />
          ))}
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {SUMMARY_ITEMS.map((item, index) => {
            const t = theme.status[item.key];
            return (
              <div
                key={item.key}
                className="flex items-end justify-between gap-3 sm:block sm:pl-5"
                style={{ borderLeft: index > 0 ? `1px solid ${p.border}` : undefined }}
              >
                <div>
                  <p
                    className="inline-flex items-center gap-2 text-xs font-semibold"
                    style={{ color: p.muted, fontFamily: MONO }}
                  >
                    <span className="size-2 rounded-full" style={{ backgroundColor: t.dot }} />
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs font-medium" style={{ color: p.muted }}>
                    {item.description}
                  </p>
                </div>
                <p
                  className="text-4xl leading-none font-bold tracking-tighter tabular-nums sm:mt-3"
                  style={{ fontFamily: MONO, color: t.text }}
                >
                  {summary[item.key]}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (theme.variant === "heritage") {
    return (
      <div
        className="mx-auto mt-10 max-w-xl border-4 border-double p-6 sm:p-8"
        style={{
          backgroundColor: p.background,
          borderColor: theme.accent,
          color: p.text,
          boxShadow: "0 18px 36px -28px #A4492B55",
        }}
      >
        <p
          className="text-center text-sm font-bold italic"
          style={{ color: p.muted, fontFamily: SERIF }}
        >
          Keadaan meja hari ini
        </p>
        <div className="mt-5 space-y-4">
          {SUMMARY_ITEMS.map((item) => (
            <div key={item.key}>
              <div className="flex items-baseline gap-3">
                <span className="text-lg font-bold" style={{ fontFamily: SERIF }}>
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className="min-w-6 flex-1 border-b-2 border-dotted"
                  style={{ borderColor: p.border }}
                />
                <span
                  className="text-3xl leading-none font-bold tabular-nums"
                  style={{ fontFamily: SERIF, color: theme.status[item.key].text }}
                >
                  {summary[item.key]}
                </span>
              </div>
              <p className="mt-0.5 text-xs italic" style={{ color: p.muted }}>
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      {SUMMARY_ITEMS.map((item) => {
        const Icon = item.icon;
        const t = theme.status[item.key];
        const value = summary[item.key];
        return (
          <article
            key={item.key}
            className="flex items-center gap-4 rounded-3xl border p-5"
            style={{
              ...toneStyle(t),
              boxShadow: `inset 0 1px 0 #FFFFFFAA, 0 18px 34px -24px ${t.dot}`,
            }}
          >
            <Ring percent={pct(value)} color={t.dot} track="#FFFFFF99">
              <Icon size={20} strokeWidth={2} />
            </Ring>
            <div>
              <p className="text-3xl leading-none font-bold tracking-tight tabular-nums">
                {value}
                <span className="ml-1.5 text-xs font-semibold opacity-80">meja</span>
              </p>
              <p className="mt-1.5 text-sm font-bold">{item.label}</p>
              <p className="text-xs font-medium opacity-80">{item.description}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* =========================================================
   PEMBEDA AREA — judul kelompok Indoor, Outdoor, dan VIP
========================================================= */

type AreaStat = { total: number; available: number };

function GroupHeader({
  id,
  area,
  theme,
  stat,
  continued,
}: {
  id: string;
  area: TableArea;
  theme: BranchTheme;
  stat: AreaStat;
  continued: boolean;
}) {
  const a = theme.areas[area];
  const Icon = AREA_ICONS[area];
  const title = (
    <>
      {AREA_LABELS[area]}
      {continued && <span className="ml-2 text-xs font-medium opacity-70">(lanjutan)</span>}
    </>
  );

  if (theme.variant === "heritage") {
    return (
      <div className="flex flex-col items-center text-center">
        <div className="flex w-full items-center gap-4" aria-hidden="true">
          <span className="h-px flex-1" style={{ backgroundColor: a.border }} />
          <span
            className="flex size-11 items-center justify-center rounded-full"
            style={{ backgroundColor: a.solid, color: a.solidText }}
          >
            <Icon size={20} strokeWidth={1.8} />
          </span>
          <span className="h-px flex-1" style={{ backgroundColor: a.border }} />
        </div>
        <h3
          id={id}
          className="mt-3 text-2xl font-bold"
          style={{ fontFamily: SERIF, color: a.softText }}
        >
          {title}
        </h3>
        <p className="mt-0.5 text-sm italic" style={{ color: theme.inkMuted, fontFamily: SERIF }}>
          {AREA_TAGLINES[area]}
        </p>
        <p className="mt-1 text-xs italic" style={{ color: theme.inkMuted, fontFamily: SERIF }}>
          {stat.total} meja, {stat.available} tersedia
        </p>
      </div>
    );
  }

  if (theme.variant === "cozy") {
    return (
      <div
        className="flex flex-wrap items-center gap-3 rounded-3xl border p-3 pr-5"
        style={{ backgroundColor: a.soft, borderColor: a.border, color: a.softText }}
      >
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: a.solid, color: a.solidText }}
        >
          <Icon size={21} strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={id} className="text-lg leading-tight font-bold">
            {title}
          </h3>
          <p className="text-xs font-medium opacity-80">{AREA_TAGLINES[area]}</p>
        </div>
        <div className="flex gap-2">
          <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold">
            {stat.total} meja
          </span>
          <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold">
            {stat.available} tersedia
          </span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: a.solid, color: a.solidText }}
        >
          <Icon size={20} strokeWidth={1.9} />
        </span>
        <div className="min-w-0 flex-1">
          <h3
            id={id}
            className="text-lg leading-tight font-bold"
            style={{ fontFamily: MONO, color: theme.ink }}
          >
            {title}
          </h3>
          <p className="text-xs font-medium" style={{ color: theme.inkMuted }}>
            {AREA_TAGLINES[area]}
          </p>
        </div>
        <div className="flex gap-2">
          {[`${stat.total} meja`, `${stat.available} tersedia`].map((text) => (
            <span
              key={text}
              className="rounded-md border px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: a.soft,
                borderColor: a.border,
                color: a.softText,
                fontFamily: MONO,
              }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="mt-3 h-px"
        style={{ background: `linear-gradient(90deg, ${a.solid}, transparent)` }}
      />
    </div>
  );
}

/* =========================================================
   KARTU MEJA
========================================================= */

/** Teks "Lihat detail meja" yang berada di dalam kartu. */
function DetailLink({
  color,
  borderColor,
  fontFamily,
  className = "",
}: {
  color: string;
  borderColor: string;
  fontFamily?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-between gap-2 border-t pt-3 text-sm font-bold transition-opacity group-hover/table:opacity-75 ${className}`}
      style={{ color, borderColor, fontFamily }}
    >
      <span>Lihat detail meja</span>
      <ArrowUpRight className="size-4 transition-transform group-hover/table:translate-x-0.5 group-hover/table:-translate-y-0.5" />
    </span>
  );
}

function useCardColors(table: TableData, theme: BranchTheme) {
  const isVip = table.area === "vip";
  const c = theme.card;
  const v = theme.vip;
  return {
    isVip,
    area: theme.areas[table.area],
    AreaIcon: AREA_ICONS[table.area],
    text: isVip ? v.text : c.text,
    muted: isVip ? v.muted : c.muted,
    iconBg: isVip ? v.iconBackground : c.iconBackground,
    iconText: isVip ? v.iconText : c.iconText,
    chipBg: isVip ? v.chipBackground : c.chipBackground,
    chipText: isVip ? v.chipText : c.chipText,
    border: isVip ? v.border : c.border,
    background: isVip ? v.background : c.background,
    title: table.name || tableLabel(table),
  };
}

function RowCard({ table, theme }: { table: TableData; theme: BranchTheme }) {
  const k = useCardColors(table, theme);
  const a = k.area;
  return (
    <article
      className="group relative grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 overflow-hidden rounded-2xl border py-4 pr-4 pl-6 transition-all duration-300 hover:-translate-y-0.5 sm:grid-cols-[6.5rem_1fr_auto_auto] sm:pr-6"
      style={{
        background: k.background,
        borderColor: k.border,
        color: k.text,
        boxShadow: k.isVip ? `0 20px 46px -26px ${theme.accent}66` : "inset 0 1px 0 #FFFFFF",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1.5"
        style={{ backgroundColor: a.solid }}
      />
      <p
        className="max-w-26 truncate text-4xl leading-none font-bold tracking-tighter sm:text-5xl"
        style={{ fontFamily: MONO, color: a.solid }}
      >
        {table.tableNumber}
      </p>
      <div className="min-w-0">
        <span
          className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-bold"
          style={{
            backgroundColor: a.soft,
            borderColor: a.border,
            color: a.softText,
            fontFamily: MONO,
          }}
        >
          <k.AreaIcon size={12} />
          {tableLabel(table)}
        </span>
        <div className="mt-1.5 flex items-center gap-2">
          <h4 title={k.title} className="truncate text-base font-bold sm:text-lg">
            {k.title}
          </h4>
          {k.isVip && (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              <Sparkles size={11} />
              Premium
            </span>
          )}
        </div>
        {table.description && (
          <p className="mt-1 line-clamp-1 text-xs font-medium" style={{ color: k.muted }}>
            {table.description}
          </p>
        )}
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 sm:contents">
        <span
          className="inline-flex items-center gap-3 rounded-lg px-3 py-2"
          style={{ backgroundColor: k.chipBg, color: k.chipText }}
        >
          <Seats count={table.capacity} color={a.solid} shape="rounded-[2px]" />
          <span className="text-xs font-semibold">{table.capacity} orang</span>
        </span>
        <StatusPill status={table.status} theme={theme} className="rounded-md" />
      </div>
      <DetailLink
        color={a.solid}
        borderColor={a.border}
        fontFamily={MONO}
        className="col-span-full"
      />
    </article>
  );
}

function TicketCard({ table, theme }: { table: TableData; theme: BranchTheme }) {
  const k = useCardColors(table, theme);
  const a = k.area;
  const t = theme.status[table.status];
  return (
    <article
      className="group relative flex min-w-0 overflow-hidden rounded-md border-2 transition-shadow duration-300 hover:shadow-xl"
      style={{
        background: k.background,
        borderColor: k.isVip ? a.solid : a.border,
        color: k.text,
        boxShadow: k.isVip ? "0 18px 34px -24px #9D482C55" : "0 14px 28px -24px #8A654455",
      }}
    >
      <div
        className="flex w-24 shrink-0 flex-col items-center justify-center gap-1 px-2 py-6 text-center sm:w-28"
        style={{ backgroundColor: a.solid, color: a.solidText, fontFamily: SERIF }}
      >
        <k.AreaIcon size={20} strokeWidth={1.8} />
        <span className="text-xs italic opacity-90">{AREA_LABELS[table.area]}</span>
        <span className="max-w-full truncate text-4xl leading-none font-bold">
          {table.tableNumber}
        </span>
      </div>
      <span
        aria-hidden="true"
        className="absolute -top-2.5 left-24 size-5 -translate-x-1/2 rounded-full border-2 sm:left-28"
        style={{ backgroundColor: theme.sectionBackground, borderColor: a.border }}
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-2.5 left-24 size-5 -translate-x-1/2 rounded-full border-2 sm:left-28"
        style={{ backgroundColor: theme.sectionBackground, borderColor: a.border }}
      />
      <div
        className="flex min-w-0 flex-1 flex-col border-l-2 border-dashed p-5"
        style={{ borderColor: a.border }}
      >
        <h4 title={k.title} className="truncate text-xl font-bold" style={{ fontFamily: SERIF }}>
          {k.title}
        </h4>
        {k.isVip && (
          <p className="mt-0.5 text-xs font-semibold italic" style={{ color: k.muted }}>
            Ruang duduk eksklusif
          </p>
        )}
        {table.description ? (
          <p className="mt-2 line-clamp-2 text-xs leading-5 font-medium" style={{ color: k.muted }}>
            {table.description}
          </p>
        ) : (
          <div className="mt-2 min-h-10" />
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <span
            className="inline-block -rotate-2 border-2 border-double px-2.5 py-0.5 text-xs font-bold"
            style={{ ...toneStyle(t), fontFamily: SERIF }}
          >
            {STATUS_LABELS[table.status]}
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: k.chipBg, color: k.chipText }}
          >
            <Users size={13} strokeWidth={2} />
            {table.capacity} orang
          </span>
          <span
            className="rounded-sm border px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: a.soft, borderColor: a.border, color: a.softText }}
          >
            {tableLabel(table)}
          </span>
        </div>
        <DetailLink
          color={theme.accent}
          borderColor={a.border}
          fontFamily={SERIF}
          className="mt-4 border-dashed"
        />
      </div>
    </article>
  );
}

function SoftCard({ table, theme }: { table: TableData; theme: BranchTheme }) {
  const k = useCardColors(table, theme);
  const c = theme.card;
  const a = k.area;
  const topText = k.isVip ? theme.vip.text : a.softText;
  const bubbleBg = k.isVip ? k.iconBg : a.solid;
  const bubbleText = k.isVip ? k.iconText : a.solidText;
  return (
    <article
      className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      style={{
        backgroundColor: c.background,
        borderColor: k.isVip ? theme.vip.border : a.border,
        color: c.text,
        boxShadow: `inset 0 1px 0 #FFFFFF, 0 20px 38px -26px ${a.solid}`,
      }}
    >
      <div
        className="relative flex h-32 flex-col justify-between overflow-hidden rounded-2xl p-4"
        style={{
          background: k.isVip ? theme.vip.background : (a.gradient ?? a.soft),
          color: topText,
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1 -bottom-6 text-[7rem] leading-none font-black tracking-tighter select-none"
          style={{ opacity: 0.16 }}
        >
          {table.tableNumber}
        </span>
        <div className="relative flex items-start justify-between gap-2">
          <StatusPill status={table.status} theme={theme} className="rounded-full" />
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: bubbleBg, color: bubbleText }}
          >
            <k.AreaIcon size={19} strokeWidth={1.8} />
          </div>
        </div>
        <p className="relative text-sm font-bold">{tableLabel(table)}</p>
      </div>
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <h4 title={k.title} className="truncate text-lg font-bold">
          {k.title}
        </h4>
        {k.isVip && (
          <p
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold"
            style={{ color: theme.eyebrow }}
          >
            <Sparkles size={12} />
            Ruang duduk eksklusif
          </p>
        )}
        {table.description ? (
          <p className="mt-2 line-clamp-2 text-xs leading-5 font-medium" style={{ color: c.muted }}>
            {table.description}
          </p>
        ) : (
          <div className="mt-2 min-h-10" />
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
            style={{ backgroundColor: c.chipBackground, color: c.chipText }}
          >
            <Seats count={table.capacity} color={a.solid} shape="rounded-full" />
            {table.capacity} orang
          </span>
          <span
            className="rounded-full border px-3 py-1.5 text-xs font-semibold"
            style={{ backgroundColor: a.soft, borderColor: a.border, color: a.softText }}
          >
            {AREA_LABELS[table.area]}
          </span>
        </div>
        <DetailLink color={theme.accent} borderColor={c.border} className="mt-4" />
      </div>
    </article>
  );
}

export function TableAvailability({ tables, branchSlug, branchConcept }: TableAvailabilityProps) {
  const [activeArea, setActiveArea] = useState<AreaFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTable, setSelectedTable] = useState<TableData | null>(null);

  // Tutup modal detail dengan tombol Escape.
  useEffect(() => {
    if (!selectedTable) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedTable(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTable]);

  const theme = resolveBranchTheme(branchSlug, branchConcept);
  const variant = theme.variant;
  const p = theme.panel;

  // Urutan: Indoor 01..akhir, lalu Outdoor 01..akhir, lalu VIP 01..akhir.
  const publicTables = useMemo(
    () =>
      tables
        .filter((table) => table.isActive && table.status !== "maintenance")
        .sort(
          (a, b) =>
            areaRank(a.area) - areaRank(b.area) ||
            a.tableNumber.localeCompare(b.tableNumber, undefined, {
              numeric: true,
              sensitivity: "base",
            }),
        ),
    [tables],
  );

  const summary = useMemo(
    () => ({
      total: publicTables.length,
      available: publicTables.filter((table) => table.status === "available").length,
      occupied: publicTables.filter((table) => table.status === "occupied").length,
      reserved: publicTables.filter((table) => table.status === "reserved").length,
    }),
    [publicTables],
  );

  const areaStats = useMemo(() => {
    const stats: Record<TableArea, AreaStat> = {
      indoor: { total: 0, available: 0 },
      outdoor: { total: 0, available: 0 },
      vip: { total: 0, available: 0 },
    };
    publicTables.forEach((table) => {
      stats[table.area].total += 1;
      if (table.status === "available") stats[table.area].available += 1;
    });
    return stats;
  }, [publicTables]);

  const filteredTables = useMemo(
    () => publicTables.filter((table) => activeArea === "all" || table.area === activeArea),
    [publicTables, activeArea],
  );
  const totalPages = Math.ceil(filteredTables.length / ITEMS_PER_PAGE);
  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));
  const pageStart = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTables = useMemo(
    () => filteredTables.slice(pageStart, pageStart + ITEMS_PER_PAGE),
    [filteredTables, pageStart],
  );

  // Kelompokkan meja di halaman ini per area agar tiap area punya judul sendiri.
  const pageGroups = useMemo(() => {
    const groups: { area: TableArea; items: TableData[]; continued: boolean }[] = [];
    paginatedTables.forEach((table, index) => {
      const last = groups[groups.length - 1];
      if (last && last.area === table.area) {
        last.items.push(table);
        return;
      }
      const firstIndexOfArea = filteredTables.findIndex((item) => item.area === table.area);
      groups.push({
        area: table.area,
        items: [table],
        continued: pageStart + index > firstIndexOfArea,
      });
    });
    return groups;
  }, [paginatedTables, filteredTables, pageStart]);

  const firstItem = filteredTables.length === 0 ? 0 : pageStart + 1;
  const lastItem = Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredTables.length);
  const busyPercent = summary.total
    ? Math.round(((summary.occupied + summary.reserved) / summary.total) * 100)
    : 0;

  function handleAreaChange(area: AreaFilter) {
    setActiveArea(area);
    setCurrentPage(1);
  }
  function goToPage(page: number) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    document
      .getElementById("ketersediaan-meja")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const inkMuted: CSSProperties = { color: theme.inkMuted };
  const headingStyle: CSSProperties = { fontFamily: theme.headingFont };
  const panelRadius =
    variant === "futuristic"
      ? "rounded-2xl"
      : variant === "heritage"
        ? "rounded-sm"
        : "rounded-3xl";
  const pageButtonRadius =
    variant === "futuristic"
      ? "rounded-lg"
      : variant === "heritage"
        ? "rounded-sm"
        : "rounded-full";
  const gridClass =
    variant === "futuristic"
      ? "mt-4 flex flex-col gap-3"
      : variant === "heritage"
        ? "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2"
        : "mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4";
  const eyebrow = (
    <p
      className="text-xs font-semibold"
      style={{ color: theme.eyebrow, fontFamily: theme.labelFont }}
    >
      {variant === "futuristic" ? "Status meja langsung" : "Ketersediaan meja"}
    </p>
  );
  const introText =
    "Pilih area dan lihat informasi meja sebelum menikmati waktu bersama teman, keluarga, atau rekan kerja di Kopilogi.";

  const content = (
    <>
      {variant === "heritage" ? (
        <div className="mx-auto max-w-2xl text-center">
          {eyebrow}
          <h2
            id="table-availability-title"
            className="mt-3 text-4xl leading-tight font-bold sm:text-5xl"
            style={headingStyle}
          >
            Temukan tempat favoritmu
          </h2>
          <div className="mt-5">
            <Ornament color={theme.accent} />
          </div>
          <p
            className="mx-auto mt-5 max-w-xl text-sm leading-7 font-medium sm:text-base"
            style={inkMuted}
          >
            {introText}
          </p>
          <p
            className="mt-6 inline-flex items-center gap-2 border-y px-6 py-2 text-sm italic"
            style={{ borderColor: p.border, color: theme.inkMuted, fontFamily: SERIF }}
          >
            <Armchair size={16} />
            Ada{" "}
            <span className="text-lg font-bold not-italic" style={{ color: theme.accent }}>
              {summary.total}
            </span>{" "}
            meja aktif di cabang ini
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            {eyebrow}
            <h2
              id="table-availability-title"
              className="mt-3 text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-5xl"
              style={headingStyle}
            >
              Temukan tempat favoritmu
            </h2>
            <p
              className="mt-4 max-w-xl text-sm leading-7 font-medium sm:text-base"
              style={inkMuted}
            >
              {introText}
            </p>
          </div>
          <div
            className="w-full border p-5 sm:w-fit sm:min-w-72"
            style={{
              borderRadius: variant === "futuristic" ? 16 : 24,
              backgroundColor: p.background,
              borderColor: p.border,
              color: p.text,
              boxShadow: `0 18px 36px -26px ${theme.card.iconBackground}`,
            }}
          >
            <div className="flex items-center gap-4">
              <div
                className="flex size-12 shrink-0 items-center justify-center"
                style={{
                  borderRadius: variant === "futuristic" ? 12 : 16,
                  backgroundColor: theme.card.iconBackground,
                  color: theme.card.iconText,
                }}
              >
                <Armchair size={23} strokeWidth={1.8} />
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight">
                  {summary.total}
                  <span className="ml-1.5 text-sm font-medium" style={{ color: p.muted }}>
                    meja aktif
                  </span>
                </p>
                <p className="text-xs font-semibold" style={{ color: p.muted }}>
                  {busyPercent}% sedang terisi atau dipesan
                </p>
              </div>
            </div>
            <div
              className="mt-4 h-2 overflow-hidden rounded-full"
              style={{ backgroundColor: theme.track }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${busyPercent}%`, backgroundColor: theme.accent }}
              />
            </div>
          </div>
        </div>
      )}

      <SummarySection theme={theme} summary={summary} />

      <div className="mt-10 sm:mt-12">
        <div
          className={
            variant === "heritage"
              ? "flex flex-col items-center gap-4 border-y py-6 text-center"
              : "flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between"
          }
          style={{ borderColor: variant === "heritage" ? p.border : theme.divider }}
        >
          <div>
            <h3 className="text-lg font-bold" style={headingStyle}>
              Pilih area meja
            </h3>
            <p className="mt-1.5 text-sm leading-6 font-medium" style={inkMuted}>
              Meja diurutkan dari Indoor, Outdoor, lalu VIP. Tiap area punya warna dan ikon sendiri.
            </p>
          </div>
          <div
            role="group"
            aria-label="Filter area meja"
            className={
              variant === "futuristic"
                ? "flex flex-wrap gap-1 rounded-xl border p-1"
                : variant === "heritage"
                  ? "flex flex-wrap justify-center gap-x-7 gap-y-2"
                  : "flex flex-wrap gap-2"
            }
            style={
              variant === "futuristic"
                ? { backgroundColor: p.background, borderColor: p.border }
                : undefined
            }
          >
            {AREA_FILTERS.map((filter) => {
              const isActive = activeArea === filter.value;
              const count =
                filter.value === "all"
                  ? publicTables.length
                  : publicTables.filter((table) => table.area === filter.value).length;
              const FilterIcon = filter.value === "all" ? null : AREA_ICONS[filter.value];
              const filterIconColor =
                filter.value === "all" || isActive ? "inherit" : theme.areas[filter.value].solid;
              const buttonClass =
                variant === "futuristic"
                  ? "inline-flex min-h-9 items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm"
                  : variant === "heritage"
                    ? "inline-flex items-center gap-2 border-b-2 px-1 pb-1.5 text-sm font-bold transition-colors sm:text-base"
                    : "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all hover:brightness-95 sm:text-sm";
              const buttonStyle: CSSProperties =
                variant === "futuristic"
                  ? {
                      backgroundColor: isActive ? theme.accent : "transparent",
                      color: isActive ? theme.accentText : p.text,
                      fontFamily: MONO,
                      outlineColor: theme.accent,
                    }
                  : variant === "heritage"
                    ? {
                        color: isActive ? theme.accent : theme.inkMuted,
                        borderBottomColor: isActive ? theme.accent : "transparent",
                        fontFamily: SERIF,
                        outlineColor: theme.accent,
                      }
                    : {
                        backgroundColor: isActive ? theme.accentBorder : p.background,
                        color: isActive ? theme.accentText : p.text,
                        borderColor: isActive ? theme.accentBorder : p.border,
                        boxShadow: isActive ? `0 10px 20px -12px ${theme.accentBorder}` : undefined,
                        outlineColor: theme.accent,
                      };
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleAreaChange(filter.value)}
                  className={`${buttonClass} focus-visible:outline-2 focus-visible:outline-offset-2`}
                  style={buttonStyle}
                >
                  {FilterIcon && <FilterIcon size={14} style={{ color: filterIconColor }} />}
                  {filter.label}
                  <span
                    className="rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                    style={{
                      backgroundColor: isActive ? theme.counterActive : `${p.border}55`,
                      color: "inherit",
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredTables.length > 0 ? (
        <>
          <div
            aria-live="polite"
            className="mt-5 flex flex-wrap items-center justify-between gap-2"
          >
            <p className="text-xs font-semibold" style={inkMuted}>
              Menampilkan{" "}
              <span className="font-bold" style={{ color: theme.ink }}>
                {firstItem}–{lastItem}
              </span>{" "}
              dari{" "}
              <span className="font-bold" style={{ color: theme.ink }}>
                {filteredTables.length}
              </span>{" "}
              meja
            </p>
            <p className="text-xs font-semibold" style={inkMuted}>
              Maksimal {ITEMS_PER_PAGE} meja per halaman
            </p>
          </div>

          {pageGroups.map((group, groupIndex) => {
            const headingId = `area-${group.area}-${groupIndex}`;
            return (
              <section
                key={`${group.area}-${groupIndex}`}
                aria-labelledby={headingId}
                className={groupIndex === 0 ? "mt-6" : "mt-10"}
              >
                <GroupHeader
                  id={headingId}
                  area={group.area}
                  theme={theme}
                  stat={areaStats[group.area]}
                  continued={group.continued}
                />

                <div className={gridClass}>
                  {group.items.map((table) => (
                    <button
                      key={table._id}
                      type="button"
                      onClick={() => setSelectedTable(table)}
                      aria-label={`Lihat detail ${table.name || `Meja ${table.tableNumber}`}`}
                      className="group/table w-full cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                    >
                      {variant === "futuristic" ? (
                        <RowCard table={table} theme={theme} />
                      ) : variant === "heritage" ? (
                        <TicketCard table={table} theme={theme} />
                      ) : (
                        <SoftCard table={table} theme={theme} />
                      )}
                    </button>
                  ))}
                </div>
              </section>
            );
          })}

          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman meja"
              className="mt-8 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between"
              style={{ borderColor: theme.divider }}
            >
              <p className="text-xs font-semibold" style={inkMuted}>
                Halaman{" "}
                <span className="font-bold" style={{ color: theme.ink }}>
                  {safeCurrentPage}
                </span>{" "}
                dari{" "}
                <span className="font-bold" style={{ color: theme.ink }}>
                  {totalPages}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={safeCurrentPage === 1}
                  onClick={() => goToPage(safeCurrentPage - 1)}
                  className={`inline-flex size-9 items-center justify-center border transition-colors disabled:cursor-not-allowed ${pageButtonRadius}`}
                  style={{
                    backgroundColor:
                      safeCurrentPage === 1 ? theme.disabledBackground : p.background,
                    color: safeCurrentPage === 1 ? theme.disabledText : p.text,
                    borderColor: p.border,
                  }}
                >
                  <ChevronLeft size={17} />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => {
                  const isActive = page === safeCurrentPage;
                  return (
                    <button
                      key={page}
                      type="button"
                      aria-label={`Halaman ${page}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => goToPage(page)}
                      className={`inline-flex size-9 items-center justify-center border text-xs font-bold tabular-nums transition-colors ${pageButtonRadius}`}
                      style={{
                        backgroundColor: isActive ? theme.accent : p.background,
                        color: isActive ? theme.accentText : p.text,
                        borderColor: isActive ? theme.accentBorder : p.border,
                        fontFamily: theme.labelFont,
                      }}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => goToPage(safeCurrentPage + 1)}
                  className={`inline-flex size-9 items-center justify-center border transition-colors disabled:cursor-not-allowed ${pageButtonRadius}`}
                  style={{
                    backgroundColor:
                      safeCurrentPage === totalPages ? theme.disabledBackground : p.background,
                    color: safeCurrentPage === totalPages ? theme.disabledText : p.text,
                    borderColor: p.border,
                  }}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </nav>
          )}
        </>
      ) : (
        <div
          className={`mt-5 border border-dashed px-5 py-12 text-center ${panelRadius}`}
          style={{ backgroundColor: p.background, borderColor: p.border, color: p.text }}
        >
          <div
            className={`mx-auto flex size-12 items-center justify-center ${variant === "heritage" ? "rounded-full" : variant === "cozy" ? "rounded-2xl" : "rounded-lg"}`}
            style={{ backgroundColor: theme.card.iconBackground, color: theme.card.iconText }}
          >
            <Armchair size={25} strokeWidth={1.7} />
          </div>
          <h4 className="mt-4 font-bold" style={headingStyle}>
            {publicTables.length === 0
              ? "Informasi meja belum tersedia"
              : "Belum ada meja di area ini"}
          </h4>
          <p
            className="mx-auto mt-2 max-w-md text-sm leading-6 font-medium"
            style={{ color: p.muted }}
          >
            {publicTables.length === 0
              ? "Informasi meja untuk cabang ini belum tersedia. Silakan hubungi staf cabang untuk mendapatkan informasi lebih lanjut."
              : "Belum ada meja yang terdaftar pada area ini. Silakan pilih area lainnya."}
          </p>
          {activeArea !== "all" && publicTables.length > 0 && (
            <button
              type="button"
              onClick={() => handleAreaChange("all")}
              className={`mt-5 inline-flex min-h-10 items-center justify-center border px-4 text-sm font-bold transition-colors hover:brightness-95 ${pageButtonRadius}`}
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
                borderColor: theme.accentBorder,
              }}
            >
              Lihat semua meja
            </button>
          )}
        </div>
      )}

      <div
        className={`mt-6 flex items-start gap-3 border p-4 ${panelRadius}`}
        style={{
          backgroundColor: p.background,
          borderColor: p.border,
          color: p.text,
          borderStyle: variant === "heritage" ? "double" : "solid",
          borderWidth: variant === "heritage" ? 3 : 1,
        }}
      >
        <Clock3 size={18} className="mt-0.5 shrink-0" style={{ color: theme.eyebrow }} />
        <p className="text-xs leading-6 font-semibold">
          Informasi status meja mengikuti data yang tersimpan di sistem dan dapat berubah
          sewaktu-waktu. Untuk memastikan ketersediaan terbaru atau melakukan reservasi, silakan
          konfirmasi kepada staf cabang.
        </p>
      </div>
    </>
  );

  const areaName = (area: TableArea) => AREA_LABELS[area];

  return (
    <>
      <section
        id="ketersediaan-meja"
        aria-labelledby="table-availability-title"
        className="scroll-mt-24 border-t px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-22"
        style={{
          backgroundColor: theme.sectionBackground,
          color: theme.ink,
          borderColor: theme.sectionDivider,
        }}
      >
        <div className="mx-auto max-w-7xl">
          {theme.shell ? (
            <div
              className="relative overflow-hidden rounded-3xl border p-5 sm:p-8 lg:p-12"
              style={{
                backgroundColor: theme.shell.color,
                backgroundImage: theme.shell.image,
                backgroundSize: theme.shell.size,
                borderColor: theme.shell.border,
                color: theme.ink,
                boxShadow: "inset 0 1px 0 #FFFFFF, 0 24px 60px -48px #52694755",
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-px"
                style={{
                  background: `linear-gradient(90deg, transparent, ${theme.accent}, transparent)`,
                }}
              />
              <div className="relative">{content}</div>
            </div>
          ) : (
            content
          )}
        </div>
      </section>

      {selectedTable && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTable(null)}
        >
          {(() => {
            const detailTheme = {
              futuristic: {
                panel: "border-cyan-400/25 bg-[#0B1118] text-slate-100",
                header: "border-cyan-400/15 bg-[#0B1118]/95",
                eyebrow: "text-cyan-400",
                muted: "text-slate-400",
                close: "border-cyan-400/20 hover:bg-cyan-400/10 hover:text-cyan-300",
                chip: "border-cyan-400/20 bg-cyan-400/10 text-cyan-200",
                card: "border-cyan-400/10 bg-[#111B25]",
                icon: "text-cyan-400",
                amenity: "border-cyan-400/15 bg-[#111B25] hover:border-cyan-400/40",
                check: "text-cyan-400",
                note: "border-cyan-400/15 bg-cyan-400/5 text-slate-300",
                button: "bg-cyan-400 text-slate-950 hover:bg-cyan-300",
              },
              heritage: {
                panel: "border-amber-900/20 bg-[#FFF9ED] text-[#422C1C]",
                header: "border-amber-900/15 bg-[#FFF9ED]/95",
                eyebrow: "text-amber-800",
                muted: "text-[#8C725B]",
                close: "border-amber-900/20 hover:bg-amber-100 hover:text-amber-900",
                chip: "border-amber-800/15 bg-amber-100 text-amber-950",
                card: "border-amber-900/10 bg-[#F8EEDC]",
                icon: "text-amber-800",
                amenity: "border-amber-900/15 bg-[#FFFDF7] hover:border-amber-700/40",
                check: "text-amber-800",
                note: "border-amber-900/15 bg-amber-100/60 text-amber-950/80",
                button: "bg-[#654329] text-amber-50 hover:bg-[#4D321F]",
              },
              cozy: {
                panel: "border-emerald-900/15 bg-[#F6FAF5] text-[#203D32]",
                header: "border-emerald-900/10 bg-[#F6FAF5]/95",
                eyebrow: "text-emerald-800",
                muted: "text-[#718477]",
                close: "border-emerald-900/15 hover:bg-emerald-100 hover:text-emerald-900",
                chip: "border-emerald-800/15 bg-emerald-100 text-emerald-900",
                card: "border-emerald-900/10 bg-white",
                icon: "text-emerald-700",
                amenity: "border-emerald-900/10 bg-white hover:border-emerald-600/35",
                check: "text-emerald-600",
                note: "border-emerald-900/10 bg-emerald-50 text-emerald-900/80",
                button: "bg-emerald-800 text-white hover:bg-emerald-700",
              },
            } as const;

            const areaThemeMap = {
              futuristic: {
                indoor: {
                  label: "INDOOR",
                  subtitle: "Ruang dalam yang nyaman",
                  symbol: "01",
                  accent: "text-sky-400",
                  line: "bg-sky-400",
                  border: "border-sky-400/50",
                  halo: "bg-sky-400/15",
                  banner: "border-sky-400/35 bg-sky-400/10",
                  bannerText: "text-sky-300",
                  chip: "border-sky-400/40 bg-sky-400/15 text-sky-200",
                  card: "border-sky-400/25 bg-sky-400/[0.06]",
                  amenity: "border-sky-400/20 hover:border-sky-400/55",
                  check: "text-sky-400",
                  note: "border-sky-400/25 bg-sky-400/[0.06]",
                  button: "bg-sky-400 text-slate-950 hover:bg-sky-300",
                },
                outdoor: {
                  label: "OUTDOOR",
                  subtitle: "Suasana terbuka dan alami",
                  symbol: "02",
                  accent: "text-emerald-400",
                  line: "bg-emerald-400",
                  border: "border-emerald-400/50",
                  halo: "bg-emerald-400/15",
                  banner: "border-emerald-400/35 bg-emerald-400/10",
                  bannerText: "text-emerald-300",
                  chip: "border-emerald-400/40 bg-emerald-400/15 text-emerald-200",
                  card: "border-emerald-400/25 bg-emerald-400/[0.06]",
                  amenity: "border-emerald-400/20 hover:border-emerald-400/55",
                  check: "text-emerald-400",
                  note: "border-emerald-400/25 bg-emerald-400/[0.06]",
                  button: "bg-emerald-400 text-emerald-950 hover:bg-emerald-300",
                },
                vip: {
                  label: "VIP ROOM",
                  subtitle: "Ruang eksklusif dengan sentuhan premium",
                  symbol: "03",
                  accent: "text-amber-400",
                  line: "bg-amber-400",
                  border: "border-amber-400/55",
                  halo: "bg-amber-400/20",
                  banner: "border-amber-400/40 bg-amber-400/10",
                  bannerText: "text-amber-300",
                  chip: "border-amber-400/45 bg-amber-400/15 text-amber-200",
                  card: "border-amber-400/30 bg-amber-400/[0.07]",
                  amenity: "border-amber-400/20 hover:border-amber-400/55",
                  check: "text-amber-400",
                  note: "border-amber-400/30 bg-amber-400/[0.07]",
                  button: "bg-amber-400 text-amber-950 hover:bg-amber-300",
                },
              },

              heritage: {
                indoor: {
                  label: "INDOOR",
                  subtitle: "Kenyamanan dalam nuansa espresso",
                  symbol: "01",
                  accent: "text-[#8B5E3C]",
                  line: "bg-[#8B5E3C]",
                  border: "border-[#8B5E3C]/55",
                  halo: "bg-[#8B5E3C]/15",
                  banner: "border-[#8B5E3C]/35 bg-[#8B5E3C]/10",
                  bannerText: "text-[#79502F]",
                  chip: "border-[#8B5E3C]/35 bg-[#8B5E3C]/10 text-[#654329]",
                  card: "border-[#8B5E3C]/25 bg-[#F2E3D0]",
                  amenity: "border-[#8B5E3C]/20 hover:border-[#8B5E3C]/55",
                  check: "text-[#8B5E3C]",
                  note: "border-[#8B5E3C]/25 bg-[#8B5E3C]/[0.07]",
                  button: "bg-[#654329] text-[#FFF9ED] hover:bg-[#4D321F]",
                },
                outdoor: {
                  label: "OUTDOOR",
                  subtitle: "Suasana terbuka bernuansa lime",
                  symbol: "02",
                  accent: "text-lime-700",
                  line: "bg-lime-500",
                  border: "border-lime-600/55",
                  halo: "bg-lime-400/20",
                  banner: "border-lime-600/35 bg-lime-400/15",
                  bannerText: "text-lime-800",
                  chip: "border-lime-600/35 bg-lime-400/20 text-lime-900",
                  card: "border-lime-600/25 bg-[#F1F5D8]",
                  amenity: "border-lime-600/20 hover:border-lime-600/55",
                  check: "text-lime-700",
                  note: "border-lime-600/25 bg-lime-400/10",
                  button: "bg-lime-700 text-white hover:bg-lime-800",
                },
                vip: {
                  label: "VIP ROOM",
                  subtitle: "Ruang eksklusif bernuansa merah ati",
                  symbol: "03",
                  accent: "text-[#8B2332]",
                  line: "bg-[#8B2332]",
                  border: "border-[#8B2332]/55",
                  halo: "bg-[#8B2332]/15",
                  banner: "border-[#8B2332]/35 bg-[#8B2332]/10",
                  bannerText: "text-[#8B2332]",
                  chip: "border-[#8B2332]/35 bg-[#8B2332]/10 text-[#761B2B]",
                  card: "border-[#8B2332]/25 bg-[#F7E9E8]",
                  amenity: "border-[#8B2332]/20 hover:border-[#8B2332]/55",
                  check: "text-[#8B2332]",
                  note: "border-[#8B2332]/25 bg-[#8B2332]/[0.06]",
                  button: "bg-[#8B2332] text-white hover:bg-[#701A29]",
                },
              },

              cozy: {
                indoor: {
                  label: "INDOOR",
                  subtitle: "Kenyamanan dalam nuansa espresso",
                  symbol: "01",
                  accent: "text-[#8B5E3C]",
                  line: "bg-[#8B5E3C]",
                  border: "border-[#8B5E3C]/55",
                  halo: "bg-[#8B5E3C]/15",
                  banner: "border-[#8B5E3C]/35 bg-[#8B5E3C]/10",
                  bannerText: "text-[#79502F]",
                  chip: "border-[#8B5E3C]/35 bg-[#8B5E3C]/10 text-[#654329]",
                  card: "border-[#8B5E3C]/25 bg-[#F2E3D0]",
                  amenity: "border-[#8B5E3C]/20 hover:border-[#8B5E3C]/55",
                  check: "text-[#8B5E3C]",
                  note: "border-[#8B5E3C]/25 bg-[#8B5E3C]/[0.07]",
                  button: "bg-[#654329] text-white hover:bg-[#4D321F]",
                },
                outdoor: {
                  label: "OUTDOOR",
                  subtitle: "Suasana terbuka bernuansa lime",
                  symbol: "02",
                  accent: "text-lime-700",
                  line: "bg-lime-500",
                  border: "border-lime-600/55",
                  halo: "bg-lime-400/20",
                  banner: "border-lime-600/35 bg-lime-400/15",
                  bannerText: "text-lime-800",
                  chip: "border-lime-600/35 bg-lime-400/20 text-lime-900",
                  card: "border-lime-600/25 bg-[#F1F5D8]",
                  amenity: "border-lime-600/20 hover:border-lime-600/55",
                  check: "text-lime-700",
                  note: "border-lime-600/25 bg-lime-400/10",
                  button: "bg-lime-700 text-white hover:bg-lime-800",
                },
                vip: {
                  label: "VIP ROOM",
                  subtitle: "Ruang eksklusif bernuansa merah ati",
                  symbol: "03",
                  accent: "text-[#8B2332]",
                  line: "bg-[#8B2332]",
                  border: "border-[#8B2332]/55",
                  halo: "bg-[#8B2332]/15",
                  banner: "border-[#8B2332]/35 bg-[#8B2332]/10",
                  bannerText: "text-[#8B2332]",
                  chip: "border-[#8B2332]/35 bg-[#8B2332]/10 text-[#761B2B]",
                  card: "border-[#8B2332]/25 bg-[#F7E9E8]",
                  amenity: "border-[#8B2332]/20 hover:border-[#8B2332]/55",
                  check: "text-[#8B2332]",
                  note: "border-[#8B2332]/25 bg-[#8B2332]/[0.06]",
                  button: "bg-[#8B2332] text-white hover:bg-[#701A29]",
                },
              },
            } as const;

            const branchTheme = detailTheme[variant];
            const areaTheme = areaThemeMap[variant][selectedTable.area];

            const statusStyle =
              selectedTable.status === "available"
                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-500"
                : selectedTable.status === "occupied"
                  ? "border-rose-500/25 bg-rose-500/10 text-rose-500"
                  : selectedTable.status === "reserved"
                    ? "border-amber-500/25 bg-amber-500/10 text-amber-600"
                    : "border-slate-500/25 bg-slate-500/10 text-slate-500";

            const statusLabel =
              selectedTable.status === "available"
                ? "Tersedia"
                : selectedTable.status === "occupied"
                  ? "Sedang digunakan"
                  : selectedTable.status === "reserved"
                    ? "Sudah dipesan"
                    : "Tidak tersedia";

            const branchName =
              variant === "futuristic"
                ? "KOPILOGI · CIKURAY"
                : variant === "heritage"
                  ? "WAROENG KOPILOGI"
                  : "KOPILOGI · TASIK";

            return (
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="table-detail-title"
                onClick={(event) => event.stopPropagation()}
                className={`relative isolate max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border shadow-2xl animate-in fade-in zoom-in-95 duration-200 ${branchTheme.panel} ${areaTheme.border}`}
              >
                <div
                  className={`pointer-events-none absolute -right-20 -top-20 -z-10 size-56 rounded-full blur-3xl ${areaTheme.halo}`}
                />

                <div className={`h-1.5 w-full ${areaTheme.line}`} />

                <div
                  className={`sticky top-0 z-20 flex items-center justify-between gap-4 border-b px-5 py-4 backdrop-blur-xl sm:px-7 ${branchTheme.header}`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold uppercase tracking-[0.2em] ${branchTheme.eyebrow}`}
                    >
                      Detail meja
                    </p>

                    <h2
                      id="table-detail-title"
                      className="mt-1 truncate text-xl font-bold tracking-tight sm:text-2xl"
                    >
                      {selectedTable.name || `Meja ${selectedTable.tableNumber}`}
                    </h2>

                    <p className={`mt-1 text-xs ${branchTheme.muted}`}>{branchName}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTable(null)}
                    aria-label="Tutup detail meja"
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${branchTheme.close}`}
                  >
                    <X className="size-5" />
                  </button>
                </div>

                <div className="space-y-6 p-5 sm:p-7">
                  {/* Banner identitas area */}
                  <div
                    className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 ${areaTheme.banner}`}
                  >
                    <div
                      className={`pointer-events-none absolute -right-5 -top-8 size-32 rounded-full blur-3xl ${areaTheme.halo}`}
                    />

                    <div className="relative flex items-center gap-4">
                      <div
                        className={`flex size-14 shrink-0 items-center justify-center rounded-2xl border text-lg font-black ${areaTheme.chip}`}
                      >
                        {areaTheme.symbol}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold tracking-[0.2em] ${areaTheme.bannerText}`}>
                          AREA MEJA
                        </p>

                        <h3
                          className={`mt-1 text-lg font-extrabold tracking-wide sm:text-xl ${areaTheme.bannerText}`}
                        >
                          {areaTheme.label}
                        </h3>

                        <p className={`mt-1 text-sm ${branchTheme.muted}`}>{areaTheme.subtitle}</p>
                      </div>

                      <div
                        className={`hidden h-12 w-1 shrink-0 rounded-full sm:block ${areaTheme.line}`}
                      />
                    </div>
                  </div>

                  {/* Badge informasi */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${areaTheme.chip}`}
                    >
                      Meja {selectedTable.tableNumber}
                    </span>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-sm font-medium ${areaTheme.chip}`}
                    >
                      {areaName(selectedTable.area)}
                    </span>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${statusStyle}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  {/* Kapasitas dan area */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className={`rounded-2xl border p-4 sm:p-5 ${areaTheme.card}`}>
                      <Users className={`mb-3 size-5 ${areaTheme.accent}`} />

                      <p className="text-2xl font-bold tracking-tight">{selectedTable.capacity}</p>

                      <p className={`mt-1 text-sm ${branchTheme.muted}`}>Kapasitas orang</p>
                    </div>

                    <div className={`rounded-2xl border p-4 sm:p-5 ${areaTheme.card}`}>
                      <Armchair className={`mb-3 size-5 ${areaTheme.accent}`} />

                      <p className="text-lg font-bold tracking-tight">
                        {areaName(selectedTable.area)}
                      </p>

                      <p className={`mt-1 text-sm ${branchTheme.muted}`}>Area meja</p>
                    </div>
                  </div>

                  {/* Deskripsi */}
                  <div>
                    <h3 className="mb-2 flex items-center gap-2 font-bold">
                      <span className={`h-5 w-1 rounded-full ${areaTheme.line}`} />
                      Tentang meja ini
                    </h3>

                    <p className={`whitespace-pre-line text-sm leading-7 ${branchTheme.muted}`}>
                      {selectedTable.description || "Informasi deskripsi meja belum tersedia."}
                    </p>
                  </div>

                  {/* Fasilitas */}
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <Sparkles className={`size-5 ${areaTheme.accent}`} />

                      <h3 className="font-bold">Fasilitas yang tersedia</h3>

                      <span
                        className={`ml-auto rounded-full border px-2.5 py-1 text-xs font-semibold ${areaTheme.chip}`}
                      >
                        {selectedTable.amenities?.length ?? 0} fasilitas
                      </span>
                    </div>

                    {selectedTable.amenities?.length ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {selectedTable.amenities.map((amenity, index) => (
                          <div
                            key={`${amenity}-${index}`}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-sm transition-colors ${areaTheme.card} ${areaTheme.amenity}`}
                          >
                            <CheckCircle2 className={`mt-0.5 size-4 shrink-0 ${areaTheme.check}`} />

                            <span className="leading-6">{amenity}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p
                        className={`rounded-xl border p-4 text-sm leading-6 ${areaTheme.card} ${branchTheme.muted}`}
                      >
                        Informasi fasilitas meja ini belum tersedia.
                      </p>
                    )}
                  </div>

                  {/* Catatan */}
                  <div className={`rounded-2xl border p-4 ${areaTheme.note}`}>
                    <div className="flex items-start gap-3">
                      <Sparkles className={`mt-0.5 size-5 shrink-0 ${areaTheme.accent}`} />

                      <p className="text-sm leading-6">
                        Tertarik dengan meja ini? Tanyakan ketersediaannya kepada staf Kopilogi saat
                        berkunjung.
                      </p>
                    </div>
                  </div>

                  {/* Tombol tutup */}
                  <button
                    type="button"
                    onClick={() => setSelectedTable(null)}
                    className={`w-full rounded-xl px-5 py-3.5 font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${areaTheme.button}`}
                  >
                    Mengerti, tutup detail
                  </button>
                </div>
              </section>
            );
          })()}
        </div>
      )}
    </>
  );
}
