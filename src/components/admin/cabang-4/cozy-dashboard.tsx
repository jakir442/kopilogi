"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Armchair,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  ChevronRight,
  CircleUserRound,
  Clock3,
  Coffee,
  Command,
  ExternalLink,
  Globe2,
  LogOut,
  MapPin,
  Menu as MenuIcon,
  MessageSquareText,
  Phone,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wifi,
  X,
} from "lucide-react";
import Image from "next/image";

import { MenuManagement, type MenuData } from "@/features/menu/components/admin/menu-management";
import { CustomerManagement } from "@/features/customers/components/admin/customer-management";
import { ContentManagement } from "@/features/content/components/admin/content-management";
import type { BranchDocument, WeeklyOpeningHours } from "@/features/branches/types";
import {
  WEEK_DAYS,
  getOpeningStatus,
  getTodayKey,
  resolveSchedule,
} from "@/features/branches/lib/opening-hours";
import {
  CozyBranchSettings,
  type BranchSettingsValues,
} from "@/components/admin/cabang-4/branch-settings";
import { TableManagement } from "@/components/admin/cabang-4/table-management";
import type { TableData } from "@/features/tables/types/table.types";

type AdminTab = "dashboard" | "menu" | "tables" | "customers" | "content" | "settings";

type CozyDashboardProps = {
  name: string;
  email: string;
  branch: BranchDocument | null;
  menus: MenuData[];
  tables: TableData[];
  onSignOut: () => Promise<void>;
  isSuperAdmin?: boolean;
  activeTab?: AdminTab;
  onSaveSettings?: (values: BranchSettingsValues) => Promise<{ success: boolean; message: string }>;
};

type NavigationItem = {
  label: string;
  description: string;
  href: string;
  icon: typeof Coffee;
  tab: AdminTab;
};

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
  description: string;
  delay?: number;
};

type BranchDashboardData = BranchDocument & {
  weeklyOpeningHours?: WeeklyOpeningHours;
  openingTime?: string;
  closingTime?: string;
  partnerships?: {
    name: string;
    url?: string;
  }[];
};

/**
 * Viora AI — platform pengelolaan chatbot Kopilogi.
 * Simpan logo di: /public/logo/viora-ai.png
 */
const VIORA_URL = "https://viora-ai-web.vercel.app/";
const VIORA_LOGO = "/logo/viora-ai.png";

const COLORS = {
  background: "#F4F3EF",
  surface: "#FFFFFF",
  text: "#2C302E",
  green: "#4A6B53",
  greenDark: "#344B3A",
  greenLight: "#E8EEE7",
  gold: "#E5A93C",
  muted: "#747A74",
  border: "#C0C4C6",
} as const;

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
};

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    description: "Ringkasan dan informasi cabang",
    href: "/admin/cabang-4",
    icon: BarChart3,
    tab: "dashboard",
  },
  {
    label: "Menu",
    description: "Kelola daftar dan informasi menu",
    href: "/admin/cabang-4?tab=menu",
    icon: Coffee,
    tab: "menu",
  },
  {
    label: "Pelanggan",
    description: "Kelola ulasan pelanggan",
    href: "/admin/cabang-4?tab=customers",
    icon: MessageSquareText,
    tab: "customers",
  },
  {
    label: "Konten Web",
    description: "Kelola konten website cabang",
    href: "/admin/cabang-4?tab=content",
    icon: Globe2,
    tab: "content",
  },
  {
    label: "Pengaturan Meja",
    description: "Kelola data dan konfigurasi meja cabang",
    href: "/admin/cabang-4?tab=tables",
    icon: Armchair,
    tab: "tables",
  },
  {
    label: "Pengaturan",
    description: "Pengaturan informasi dan operasional cabang",
    href: "/admin/cabang-4?tab=settings",
    icon: Settings,
    tab: "settings",
  },
];

/**
 * Berlangganan perubahan waktu setiap satu menit.
 */
function subscribeToMinuteChanges(onStoreChange: () => void) {
  const timer = setInterval(onStoreChange, 60_000);

  return () => clearInterval(timer);
}

/**
 * Snapshot waktu browser.
 */
function getClientTimeSnapshot(): number | null {
  if (typeof window === "undefined") {
    return null;
  }

  return Math.floor(Date.now() / 60_000);
}

/**
 * Snapshot server untuk menjaga konsistensi hydration.
 */
function getServerTimeSnapshot(): number | null {
  return null;
}

function StatCard({ icon, label, value, description, delay = 0 }: StatCardProps) {
  return (
    <motion.article
      variants={fadeUp}
      transition={{ delay }}
      className="group relative overflow-hidden rounded-2xl border border-[#C0C4C6]/60 bg-white p-5 shadow-[0_8px_28px_rgba(44,48,46,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#4A6B53]/25 hover:shadow-[0_16px_36px_rgba(44,48,46,0.075)]"
    >
      <div
        aria-hidden="true"
        className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#4A6B53]/[0.045] transition-transform duration-500 group-hover:scale-150"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#747A74]">{label}</p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#2C302E]">{value}</p>

          <p className="mt-1 text-sm leading-5 text-[#747A74]">{description}</p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE7] text-[#4A6B53] transition-colors group-hover:bg-[#4A6B53] group-hover:text-white">
          {icon}
        </div>
      </div>
    </motion.article>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A6B53] sm:text-[11px]">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#2C302E] sm:text-2xl">
        {title}
      </h2>

      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#747A74]">{description}</p>
    </div>
  );
}

function NavigationLink({
  item,
  activeTab,
  onNavigate,
  mobile = false,
}: {
  item: NavigationItem;
  activeTab: AdminTab;
  onNavigate?: () => void;
  mobile?: boolean;
}) {
  const Icon = item.icon;
  const isActive = item.tab === activeTab;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      title={item.description}
      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
        isActive
          ? "bg-[#E8EEE7] text-[#344B3A] shadow-sm"
          : mobile
            ? "text-white/65 hover:bg-white/[0.07] hover:text-white"
            : "text-white/65 hover:bg-white/[0.07] hover:text-white"
      }`}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" />

      <span className="flex-1 font-medium">{item.label}</span>

      {isActive && <ChevronRight className="h-4 w-4 text-[#4A6B53]" />}
    </Link>
  );
}

function Brand({ mobile = false }: { mobile?: boolean }) {
  return (
    <Link
      href="/admin/cabang-4"
      className="group flex items-center gap-3"
      aria-label="Kopilogi Tasik — Dashboard"
    >
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm transition-transform duration-300 group-hover:-rotate-3 ${
          mobile ? "h-9 w-9" : "h-10 w-10"
        }`}
      >
        <Image
          src="/logo/kopilogi-no-bg.png"
          alt="Logo Kopilogi"
          fill
          sizes={mobile ? "36px" : "40px"}
          className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
          priority
        />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-[0.08em] text-white">
          KOPILOGI
          <span className="ml-1 text-[#E5A93C]">TASIK</span>
        </p>

        <p className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-white/45">
          Contemporary Cozy · 04
        </p>
      </div>
    </Link>
  );
}

function UserIdentity({
  name,
  email,
  mobile = false,
}: {
  name: string;
  email: string;
  mobile?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.08]">
        <CircleUserRound className="h-[18px] w-[18px] text-[#E5A93C]" />
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-white">{name}</p>

        <p className="truncate text-xs text-white/45">{email}</p>

        {mobile && <p className="mt-1 text-[10px] text-white/40">Administrator Cabang 4</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Viora AI                                                           */
/* ------------------------------------------------------------------ */

/** Logo Viora AI dalam kotak putih agar hijau logo tetap tajam di atas latar gelap. */
function VioraLogo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-[#4A6B53]/15"
      style={{ width: size, height: size }}
    >
      <Image
        src={VIORA_LOGO}
        alt="Logo Viora AI"
        fill
        sizes={`${size}px`}
        className="object-contain p-[14%]"
      />
    </span>
  );
}

/** Kartu ringkas Viora AI untuk sidebar desktop dan drawer mobile (latar hijau tua). */
function VioraSidebarCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <a
      href={VIORA_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNavigate}
      className="group relative block overflow-hidden rounded-2xl border border-[#E5A93C]/25 bg-gradient-to-br from-[#4A6B53] to-[#2B3F31] p-4 shadow-[0_10px_28px_rgba(0,0,0,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E5A93C]/55 hover:shadow-[0_16px_36px_rgba(0,0,0,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/70"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full border border-white/[0.12]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-4 h-16 w-16 rounded-full bg-[#E5A93C]/15 blur-xl transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="relative flex items-center gap-3">
        <VioraLogo size={46} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm font-semibold text-white">
            Viora AI
            <span className="rounded-full bg-[#E5A93C] px-2 py-0.5 text-[9px] font-semibold leading-none text-[#2C302E]">
              Chatbot
            </span>
          </p>
          <p className="mt-1 text-[11px] leading-4 text-white/65">
            Kelola chatbot dan basis pengetahuan Kopilogi.
          </p>
        </div>
      </div>

      <div className="relative mt-3.5 flex items-center justify-between border-t border-white/[0.12] pt-3 text-xs font-semibold text-[#E5A93C]">
        <span>Buka Viora AI</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </a>
  );
}

const VIORA_FEATURES = [
  {
    icon: MessageSquareText,
    title: "Jawab pertanyaan pelanggan",
    description: "Chatbot membalas soal menu, jam buka, dan lokasi kapan saja.",
  },
  {
    icon: BookOpen,
    title: "Atur basis pengetahuan",
    description: "Tambah dan perbarui informasi yang menjadi rujukan jawaban.",
  },
  {
    icon: SlidersHorizontal,
    title: "Sesuaikan perilaku chatbot",
    description: "Tentukan gaya bahasa dan batasan topik sesuai karakter Kopilogi Tasik.",
  },
] as const;

/** Banner utama Viora AI di halaman dashboard. */
function VioraShowcase() {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      aria-labelledby="viora-heading"
      className="mt-8 overflow-hidden rounded-[26px] border border-[#C0C4C6]/60 bg-white shadow-[0_12px_36px_rgba(44,48,46,0.05)]"
    >
      <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
        {/* Kiri: penjelasan dan tautan */}
        <div className="relative p-6 sm:p-8 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full bg-[#4A6B53]/[0.06] blur-2xl"
          />

          <div className="relative">
            <div className="flex items-center gap-3.5">
              <VioraLogo size={54} />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A6B53] sm:text-[11px]">
                  AI Assistant
                </p>
                <h2
                  id="viora-heading"
                  className="mt-1 text-2xl font-semibold tracking-tight text-[#2C302E] sm:text-3xl"
                >
                  Viora AI
                </h2>
              </div>
            </div>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#747A74] sm:text-base">
              Platform untuk mengelola chatbot Kopilogi Tasik. Atur cara chatbot menjawab pelanggan
              dan jaga informasinya tetap akurat, semuanya dari satu tempat.
            </p>

            <ul className="mt-6 space-y-3.5">
              {VIORA_FEATURES.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE7] text-[#4A6B53]">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2C302E]">{title}</p>
                    <p className="mt-0.5 text-sm leading-5 text-[#747A74]">{description}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={VIORA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group/cta inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#344B3A] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(52,75,58,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4A6B53] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] focus-visible:ring-offset-2"
              >
                <Sparkles className="h-4 w-4 text-[#E5A93C]" />
                Buka Viora AI
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
              </a>

              <span className="inline-flex items-center gap-2 text-xs text-[#747A74]">
                <ExternalLink className="h-3.5 w-3.5" />
                Terbuka di tab baru
              </span>
            </div>
          </div>
        </div>

        {/* Kanan: contoh percakapan chatbot */}
        <div className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-[#344B3A] via-[#4A6B53] to-[#536E55] p-9 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/[0.12]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-[12%] h-44 w-44 rounded-full border border-[#E5A93C]/25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 right-10 h-28 w-28 rounded-full bg-[#E5A93C]/15 blur-2xl"
          />

          <div className="relative w-full max-w-[340px] rounded-2xl border border-white/15 bg-white/[0.09] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.25)] backdrop-blur-md">
            <div className="flex items-center gap-3 border-b border-white/[0.12] pb-3">
              <VioraLogo size={34} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">Viora AI</p>
                <p className="flex items-center gap-1.5 text-[11px] text-[#E5A93C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5A93C]" />
                  Siap menjawab
                </p>
              </div>
              <span className="text-[10px] text-white/50">Contoh percakapan</span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-[#E5A93C] px-3.5 py-2.5 text-sm font-medium text-[#2C302E]">
                Hari ini buka sampai jam berapa?
              </div>
              <div className="w-fit max-w-[88%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-sm leading-5 text-[#2C302E]">
                Kopilogi Tasik buka sampai pukul 22.00 malam ini. Mau saya bantu pilihkan menu?
              </div>
              <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-white/[0.12] px-3.5 py-3">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="h-1.5 w-1.5 rounded-full bg-white/80"
                    animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      delay: dot * 0.18,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

export function CozyDashboard({
  name,
  email,
  branch,
  menus,
  tables,
  onSignOut,
  isSuperAdmin = false,
  activeTab = "dashboard",
  onSaveSettings,
}: CozyDashboardProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAllDays, setShowAllDays] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const timeSnapshot = useSyncExternalStore(
    subscribeToMinuteChanges,
    getClientTimeSnapshot,
    getServerTimeSnapshot,
  );

  const now = timeSnapshot === null ? null : new Date(timeSnapshot * 60_000);

  const branchName = branch?.name ?? "Kopilogi Tasik";
  const branchAddress = branch?.address ?? "Informasi alamat cabang belum tersedia.";

  const firstName = name.trim().split(/\s+/)[0] || "Admin";

  const branchView = branch as BranchDashboardData | null;

  const openingSource = {
    weekly: branchView?.weeklyOpeningHours,
    openingTime: branchView?.openingTime,
    closingTime: branchView?.closingTime,
  };

  const schedule = resolveSchedule(openingSource);
  const hasWeeklySchedule = Boolean(branchView?.weeklyOpeningHours);

  const openingStatus = now ? getOpeningStatus(openingSource, now) : null;

  const todayKey = now ? getTodayKey(now) : null;

  const todayLabel = WEEK_DAYS.find((day) => day.key === todayKey)?.label ?? "Hari ini";

  const todaySchedule = todayKey && schedule ? schedule[todayKey] : null;

  const openDaysCount = schedule ? WEEK_DAYS.filter((day) => schedule[day.key].isOpen).length : 0;

  const closedDaysCount = schedule ? WEEK_DAYS.length - openDaysCount : 0;

  const partnerships = branchView?.partnerships ?? [];

  const visibleDays = schedule
    ? showAllDays
      ? WEEK_DAYS
      : WEEK_DAYS.filter((day) => day.key === todayKey)
    : [];

  const formatTime = (value: string) => value.replace(":", ".");

  useEffect(() => {
    const root = document.documentElement;

    root.classList.add("cozy-theme");

    return () => {
      root.classList.remove("cozy-theme");
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  const handleSignOut = async () => {
    if (signingOut) return;

    closeMobileMenu();
    setSigningOut(true);

    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  const renderTablesContent = () => (
    <div className="min-h-screen bg-[#F4F3EF]">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <TableManagement
          branchSlug={branch?.slug ?? "cabang-4"}
          branchName={branch?.name ?? "Kopilogi Tasik"}
          initialTables={tables}
        />
      </div>
    </div>
  );

  const renderSettingsContent = () => (
    <div className="min-h-screen bg-[#F4F3EF]">
      <CozyBranchSettings
        initialData={{
          name: branch?.name ?? "",
          address: branch?.address ?? "",
          phone: branch?.phone ?? "",
          googleMapsUrl: branch?.googleMapsUrl ?? "",
          weeklyOpeningHours: branchView?.weeklyOpeningHours,
          openingTime: branchView?.openingTime,
          closingTime: branchView?.closingTime,
          partnerships: (branchView?.partnerships ?? []).map((partner) => ({
            name: partner.name,
            url: partner.url ?? "",
          })),
        }}
        onSave={onSaveSettings}
      />
    </div>
  );

  const renderContent = () => {
    if (activeTab === "menu") {
      return (
        <div className="min-h-screen bg-[#F4F3EF]">
          <div className="mx-auto w-full max-w-[1600px]">
            <MenuManagement
              initialMenus={menus}
              branchId={branch?._id ? String(branch._id) : undefined}
              theme="contemporary-cozy"
            />
          </div>
        </div>
      );
    }

    if (activeTab === "customers") {
      return (
        <div className="min-h-screen bg-[#F4F3EF]">
          <div className="mx-auto w-full max-w-[1600px]">
            <CustomerManagement
              branchId={branch?._id ? String(branch._id) : undefined}
              branchSlug={branch?.slug ?? "cabang-4"}
              branchName={branchName}
            />
          </div>
        </div>
      );
    }

    if (activeTab === "content") {
      return (
        <div className="min-h-screen bg-[#F4F3EF]">
          <div className="mx-auto w-full max-w-[1600px]">
            <ContentManagement
              branchId={branch?._id ? String(branch._id) : undefined}
              branchSlug="cabang-4"
              branchName={branchName}
            />
          </div>
        </div>
      );
    }

    if (activeTab === "tables") {
      return renderTablesContent();
    }

    if (activeTab === "settings") {
      return renderSettingsContent();
    }

    return (
      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
        {/* Workspace toolbar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-8 hidden items-center justify-between gap-4 lg:flex"
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A6B53]">
              Admin Workspace
            </p>

            <p className="mt-1 text-sm text-[#747A74]">{branchName} · Cabang 04</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 items-center gap-2 rounded-xl border border-[#C0C4C6]/60 bg-white px-3 text-[#747A74]">
              <Bell className="h-4 w-4 text-[#4A6B53]" />
              <span className="text-xs">Panel administrasi</span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#C0C4C6]/60 bg-white px-3 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4A6B53] text-white">
                <CircleUserRound className="h-4 w-4" />
              </div>

              <div className="max-w-[180px]">
                <p className="truncate text-xs font-semibold text-[#2C302E]">{name}</p>

                <p className="truncate text-[10px] text-[#747A74]">Administrator</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative isolate overflow-hidden rounded-[26px] border border-[#344B3A]/20 bg-gradient-to-br from-[#344B3A] via-[#4A6B53] to-[#536E55] px-5 py-8 text-white shadow-[0_20px_55px_rgba(52,75,58,0.16)] sm:rounded-[28px] sm:px-8 sm:py-10 lg:px-10 lg:py-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/[0.12]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border border-white/[0.10]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-[22%] h-48 w-48 rounded-full border border-[#E5A93C]/20"
          />

          <div
            aria-hidden="true"
            className="absolute -right-8 bottom-8 h-32 w-32 rounded-full bg-[#E5A93C]/10 blur-2xl"
          />

          <div
            aria-hidden="true"
            className="absolute right-8 top-8 hidden grid-cols-3 gap-2 opacity-40 sm:grid"
          >
            {Array.from({ length: 9 }).map((_, index) => (
              <span key={index} className="h-1.5 w-1.5 rounded-full bg-[#E5A93C]" />
            ))}
          </div>

          <div className="relative max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#E5A93C]" />

              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/80 sm:text-[10px]">
                Contemporary Cozy · Cabang 04
              </span>
            </div>

            <p className="text-sm font-medium uppercase tracking-[0.16em] text-white/65">
              Selamat datang, {firstName}.
            </p>

            <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              A Space to Feel
              <br />
              <span className="text-[#E5A93C]">Good, Every Day.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Kelola informasi Kopilogi Tasik melalui ruang kerja yang nyaman, natural, dan
              terstruktur. Jaga agar informasi menu, identitas cabang, serta pengalaman pelanggan
              selalu konsisten.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/admin/cabang-4?tab=menu"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#E5A93C] px-4 py-2.5 text-sm font-semibold text-[#2C302E] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#F0BB56]"
              >
                <Coffee className="h-4 w-4" />
                Kelola Menu
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href="/admin/cabang-4?tab=customers"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.14]"
              >
                <MessageSquareText className="h-4 w-4" />
                Pelanggan
              </Link>

              {branch?.googleMapsUrl && (
                <a
                  href={branch.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.14]"
                >
                  <MapPin className="h-4 w-4" />
                  Lihat Lokasi
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              <a
                href={VIORA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#E5A93C]/45 bg-[#E5A93C]/[0.12] px-4 py-2.5 text-sm font-semibold text-[#F3CF86] transition-all hover:-translate-y-0.5 hover:bg-[#E5A93C]/[0.22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/70"
              >
                <Sparkles className="h-4 w-4" />
                Buka Viora AI
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-7 right-8 hidden text-right sm:block">
            <p className="text-[9px] uppercase tracking-[0.25em] text-white/45">Branch</p>

            <p className="mt-1 text-6xl font-semibold leading-none tracking-[-0.08em] text-white/[0.10]">
              04
            </p>
          </div>
        </motion.section>

        {/* Overview */}
        <motion.section variants={fadeUp} initial="hidden" animate="visible" className="mt-9">
          <SectionTitle
            eyebrow="Overview"
            title="Ringkasan workspace"
            description="Akses pengelolaan informasi cabang dari satu tempat. Data operasional yang belum terintegrasi tidak ditampilkan sebagai angka aktual."
          />

          <motion.div variants={fadeUp} className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Coffee className="h-4 w-4" />}
              label="Menu"
              value="—"
              description="Ringkasan menu belum tersedia"
              delay={0.05}
            />

            <StatCard
              icon={<ShoppingBag className="h-4 w-4" />}
              label="Pesanan"
              value="—"
              description="Belum terhubung ke sistem pesanan"
              delay={0.1}
            />

            <StatCard
              icon={<Users className="h-4 w-4" />}
              label="Pelanggan"
              value="—"
              description="Data pelanggan belum tersedia"
              delay={0.15}
            />

            <StatCard
              icon={<BarChart3 className="h-4 w-4" />}
              label="Performa"
              value="—"
              description="Analitik belum tersedia"
              delay={0.2}
            />
          </motion.div>
        </motion.section>

        {/* Viora AI showcase */}
        <VioraShowcase />

        {/* Informasi cabang dan aksi cepat */}
        <section className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          <motion.article
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-[#C0C4C6]/60 bg-white p-5 shadow-[0_8px_28px_rgba(44,48,46,0.025)] sm:p-6"
          >
            <SectionTitle
              eyebrow="Branch Information"
              title="Identitas Cabang"
              description="Informasi dasar yang digunakan untuk merepresentasikan Kopilogi Tasik."
            />

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#C0C4C6]/35 bg-[#F4F3EF] p-4">
                <div className="flex items-center gap-2 text-[#747A74]">
                  <Building2 className="h-4 w-4 text-[#4A6B53]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Nama Cabang
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-[#2C302E]">{branchName}</p>
              </div>

              <div className="rounded-xl border border-[#C0C4C6]/35 bg-[#F4F3EF] p-4">
                <div className="flex items-center gap-2 text-[#747A74]">
                  <MapPin className="h-4 w-4 text-[#4A6B53]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Lokasi
                  </span>
                </div>

                <p className="mt-2 line-clamp-3 text-sm font-medium leading-5 text-[#2C302E]">
                  {branchAddress}
                </p>
              </div>

              <div className="rounded-xl border border-[#C0C4C6]/35 bg-[#F4F3EF] p-4">
                <div className="flex items-center gap-2 text-[#747A74]">
                  <Coffee className="h-4 w-4 text-[#4A6B53]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Konsep
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-[#2C302E]">Contemporary Cozy</p>

                <p className="mt-1 text-xs leading-5 text-[#747A74]">
                  Natural, modern, dan nyaman.
                </p>
              </div>

              <div className="rounded-xl border border-[#C0C4C6]/35 bg-[#F4F3EF] p-4">
                <div className="flex items-center gap-2 text-[#747A74]">
                  <CircleUserRound className="h-4 w-4 text-[#4A6B53]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Administrator
                  </span>
                </div>

                <p className="mt-2 break-words text-sm font-semibold text-[#2C302E]">{email}</p>
              </div>

              <div className="rounded-xl border border-[#C0C4C6]/35 bg-[#F4F3EF] p-4">
                <div className="flex items-center gap-2 text-[#747A74]">
                  <Clock3 className="h-4 w-4 text-[#4A6B53]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Status Operasional
                  </span>
                </div>

                {openingStatus ? (
                  <div className="mt-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        openingStatus.isOpen
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          openingStatus.isOpen ? "bg-emerald-600" : "bg-rose-600"
                        }`}
                      />
                      {openingStatus.label}
                    </span>

                    <p className="mt-2 text-xs leading-5 text-[#747A74]">{openingStatus.detail}</p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm font-medium text-[#747A74]">
                    {schedule ? "Memuat status..." : "Jadwal belum diatur"}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#C0C4C6]/35 bg-[#F4F3EF] p-4">
                <div className="flex items-center gap-2 text-[#747A74]">
                  <Phone className="h-4 w-4 text-[#4A6B53]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Nomor Kontak
                  </span>
                </div>

                {branch?.phone ? (
                  <a
                    href={`https://wa.me/${branch.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block break-words text-sm font-semibold text-[#4A6B53] transition-colors hover:text-[#344B3A]"
                  >
                    {branch.phone}
                  </a>
                ) : (
                  <p className="mt-2 text-sm font-semibold text-[#2C302E]">Belum diatur</p>
                )}
              </div>
            </div>

            {branch?.googleMapsUrl && (
              <a
                href={branch.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#4A6B53] transition-colors hover:text-[#344B3A]"
              >
                Buka lokasi cabang
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </motion.article>

          {/* Quick actions */}
          <motion.article
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-[#C0C4C6]/60 bg-white p-5 shadow-[0_8px_28px_rgba(44,48,46,0.025)] sm:p-6"
          >
            <SectionTitle
              eyebrow="Quick Actions"
              title="Aksi Cepat"
              description="Akses fitur pengelolaan yang tersedia saat ini."
            />

            <div className="mt-6 space-y-3">
              <Link
                href="/admin/cabang-4?tab=menu"
                className="group flex items-center gap-4 rounded-xl border border-[#C0C4C6]/50 p-4 transition-all hover:border-[#4A6B53]/35 hover:bg-[#F4F3EF]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE7] text-[#4A6B53] transition-colors group-hover:bg-[#4A6B53] group-hover:text-white">
                  <Coffee className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#2C302E]">Kelola Menu</p>

                  <p className="mt-1 text-xs leading-5 text-[#747A74]">
                    Tambah dan perbarui informasi menu cabang.
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-[#747A74]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#4A6B53]" />
              </Link>

              <Link
                href="/admin/cabang-4?tab=customers"
                className="group flex items-center gap-4 rounded-xl border border-[#C0C4C6]/50 p-4 transition-all hover:border-[#4A6B53]/35 hover:bg-[#F4F3EF]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE7] text-[#4A6B53] transition-colors group-hover:bg-[#4A6B53] group-hover:text-white">
                  <MessageSquareText className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#2C302E]">Pelanggan</p>

                  <p className="mt-1 text-xs leading-5 text-[#747A74]">
                    Kelola dan moderasi ulasan pelanggan.
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-[#747A74]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#4A6B53]" />
              </Link>

              <Link
                href="/admin/cabang-4?tab=content"
                className="group flex items-center gap-4 rounded-xl border border-[#C0C4C6]/50 p-4 transition-all hover:border-[#4A6B53]/35 hover:bg-[#F4F3EF]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F9EED9] text-[#9A6A14] transition-colors group-hover:bg-[#E5A93C] group-hover:text-[#2C302E]">
                  <Globe2 className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#2C302E]">Konten Web</p>

                  <p className="mt-1 text-xs leading-5 text-[#747A74]">
                    Kelola konten website cabang.
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-[#747A74]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#4A6B53]" />
              </Link>

              <Link
                href="/admin/cabang-4?tab=tables"
                className="group flex items-center gap-4 rounded-xl border border-[#C0C4C6]/50 p-4 transition-all hover:border-[#4A6B53]/35 hover:bg-[#F4F3EF]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE7] text-[#4A6B53] transition-colors group-hover:bg-[#4A6B53] group-hover:text-white">
                  <Armchair className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#2C302E]">Pengaturan Meja</p>

                  <p className="mt-1 text-xs leading-5 text-[#747A74]">
                    Buka halaman konfigurasi meja cabang.
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-[#747A74]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#4A6B53]" />
              </Link>

              <Link
                href="/admin/cabang-4?tab=settings"
                className="group flex items-center gap-4 rounded-xl border border-[#C0C4C6]/50 p-4 transition-all hover:border-[#4A6B53]/35 hover:bg-[#F4F3EF]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE7] text-[#4A6B53] transition-colors group-hover:bg-[#4A6B53] group-hover:text-white">
                  <Settings className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#2C302E]">Pengaturan Cabang</p>

                  <p className="mt-1 text-xs leading-5 text-[#747A74]">
                    Jam operasional, kontak, dan media kerja sama.
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-[#747A74]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#4A6B53]" />
              </Link>

              <div className="rounded-xl border border-[#E5A93C]/25 bg-[#FBF6EA] p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#A87417] shadow-sm">
                    <Sparkles className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#2C302E]">Informasi tetap akurat</p>

                    <p className="mt-1 text-xs leading-5 text-[#747A74]">
                      Periksa nama, deskripsi, foto, dan harga menu sebelum perubahan ditampilkan
                      kepada pelanggan.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.article>
        </section>

        {/* Jam Operasional Hari Ini */}
        <motion.section variants={fadeUp} initial="hidden" animate="visible" className="mt-6">
          <article className="relative overflow-hidden rounded-2xl border border-[#C0C4C6]/60 bg-white p-5 shadow-[0_8px_28px_rgba(44,48,46,0.035)] sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#4A6B53]/[0.06] blur-2xl"
            />

            <div className="relative grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EEE7] text-[#4A6B53]">
                    <Clock3 className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A6B53]">
                      Operating Hours
                    </p>

                    <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#2C302E]">
                      Jam Operasional Hari Ini
                    </h2>
                  </div>
                </div>

                <p className="mt-5 text-sm font-medium text-[#747A74]">
                  {todayLabel}
                  {now && (
                    <span className="ml-2">
                      ·{" "}
                      {now.toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  )}
                </p>

                <p className="mt-2 text-3xl font-semibold tracking-tight text-[#344B3A] sm:text-4xl">
                  {todaySchedule?.isOpen
                    ? `${formatTime(todaySchedule.open)} – ${formatTime(todaySchedule.close)}`
                    : todaySchedule
                      ? "Tutup sepanjang hari"
                      : "Jadwal belum tersedia"}
                </p>

                <p className="mt-3 max-w-xl text-sm leading-6 text-[#747A74]">
                  {todaySchedule
                    ? todaySchedule.isOpen
                      ? "Periksa status operasional untuk mengetahui apakah cabang sedang buka atau sudah tutup."
                      : "Cabang dijadwalkan tutup hari ini. Periksa pengaturan jika jadwal perlu diperbarui."
                    : "Atur jadwal operasional melalui menu Pengaturan Cabang agar informasi ini dapat ditampilkan."}
                </p>
              </div>

              <div className="rounded-2xl border border-[#C0C4C6]/40 bg-[#F4F3EF] p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#747A74]">
                  Status Saat Ini
                </p>

                {openingStatus ? (
                  <>
                    <div className="mt-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${
                          openingStatus.isOpen
                            ? "bg-[#E8EEE7] text-[#344B3A]"
                            : "bg-[#F7E8E5] text-[#9B4438]"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            openingStatus.isOpen ? "bg-[#4A6B53]" : "bg-[#B94C40]"
                          }`}
                        />

                        {openingStatus.label}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[#747A74]">{openingStatus.detail}</p>
                  </>
                ) : (
                  <p className="mt-4 text-sm leading-6 text-[#747A74]">
                    {schedule ? "Memuat status operasional..." : "Jadwal operasional belum diatur."}
                  </p>
                )}

                <Link
                  href="/admin/cabang-4?tab=settings"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#4A6B53] transition-colors hover:text-[#344B3A]"
                >
                  Kelola jam operasional
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>
        </motion.section>

        {/* Jadwal operasional dan media kerja sama */}
        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <motion.article
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-[#C0C4C6]/60 bg-white p-5 shadow-[0_8px_28px_rgba(44,48,46,0.025)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <SectionTitle
                eyebrow="Operating Hours"
                title="Jadwal Mingguan"
                description="Jam buka dan tutup cabang untuk setiap hari."
              />

              {schedule && (
                <button
                  type="button"
                  onClick={() => setShowAllDays((current) => !current)}
                  aria-expanded={showAllDays}
                  className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#4A6B53] transition-colors hover:bg-[#E8EEE7]"
                >
                  {showAllDays ? "Ringkas" : "Lihat semua"}
                </button>
              )}
            </div>

            {schedule ? (
              <>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#4A6B53]/15 bg-[#E8EEE7] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A6B53]">
                      Hari Buka
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#344B3A]">
                      {openDaysCount}
                      <span className="ml-1 text-xs font-medium text-[#747A74]">dari 7 hari</span>
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#C0C4C6]/40 bg-[#F4F3EF] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#747A74]">
                      Hari Tutup
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#2C302E]">
                      {closedDaysCount}
                      <span className="ml-1 text-xs font-medium text-[#747A74]">dari 7 hari</span>
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-2">
                  {visibleDays.map(({ key, label }) => {
                    const day = schedule[key];
                    const isToday = key === todayKey;

                    return (
                      <li
                        key={key}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                          isToday
                            ? "border-[#4A6B53]/30 bg-[#E8EEE7]"
                            : "border-[#C0C4C6]/40 bg-[#F8F8F5]"
                        }`}
                      >
                        <span className="text-sm font-semibold text-[#2C302E]">
                          {label}
                          {isToday && <span className="ml-1 text-[#4A6B53]">(Hari ini)</span>}
                        </span>

                        <span
                          className={`text-right text-sm ${
                            day.isOpen ? "font-medium text-[#344B3A]" : "text-[#747A74]"
                          }`}
                        >
                          {day.isOpen
                            ? `${formatTime(day.open)} - ${formatTime(day.close)}`
                            : "Tutup"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <p className="mt-6 rounded-xl border border-dashed border-[#C0C4C6] px-4 py-5 text-center text-sm text-[#747A74]">
                Jadwal mingguan belum diatur.
              </p>
            )}

            {schedule && !hasWeeklySchedule && (
              <p className="mt-3 text-xs leading-5 text-[#747A74]">
                Menampilkan jam operasional lama. Simpan jadwal mingguan di Pengaturan untuk
                memperbarui.
              </p>
            )}
          </motion.article>

          <motion.article
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-[#C0C4C6]/60 bg-white p-5 shadow-[0_8px_28px_rgba(44,48,46,0.025)] sm:p-6"
          >
            <SectionTitle
              eyebrow="Partnership"
              title="Media Kerja Sama"
              description="Platform partner yang terhubung dengan cabang ini."
            />

            {partnerships.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {partnerships.map((partner) =>
                  partner.url ? (
                    <a
                      key={`${partner.name}-${partner.url}`}
                      href={partner.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#C0C4C6]/60 bg-[#F4F3EF] px-3.5 py-2 text-xs font-medium text-[#344B3A] transition-colors hover:border-[#4A6B53]/40 hover:bg-[#E8EEE7]"
                    >
                      {partner.name}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span
                      key={partner.name}
                      className="inline-flex items-center rounded-full border border-[#C0C4C6]/60 bg-[#F4F3EF] px-3.5 py-2 text-xs font-medium text-[#344B3A]"
                    >
                      {partner.name}
                    </span>
                  ),
                )}
              </div>
            ) : (
              <p className="mt-6 rounded-xl border border-dashed border-[#C0C4C6] px-4 py-5 text-center text-sm text-[#747A74]">
                Belum ada media kerja sama.
              </p>
            )}
          </motion.article>
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col gap-3 border-t border-[#C0C4C6]/60 py-6 text-xs text-[#747A74] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Kopilogi · Admin Workspace Cabang 4</p>

          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4A6B53]" />
            Contemporary Cozy Interface
            <span className="ml-1 h-1 w-1 rounded-full bg-[#E5A93C]" />
          </p>
        </footer>
      </div>
    );
  };

  return (
    <div
      className="min-h-screen bg-[#F4F3EF] text-[#2C302E] selection:bg-[#E5A93C]/30"
      style={
        {
          "--cozy-green": COLORS.green,
          "--cozy-gold": COLORS.gold,
          "--cozy-background": COLORS.background,
          "--cozy-text": COLORS.text,
        } as CSSProperties
      }
    >
      {/* Background decoration */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#4A6B53]/[0.055] blur-3xl" />

        <div className="absolute -bottom-40 left-[20%] h-[360px] w-[360px] rounded-full bg-[#E5A93C]/[0.07] blur-3xl" />
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-white/[0.08] bg-[#344B3A] text-white lg:flex">
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex h-20 shrink-0 items-center border-b border-white/[0.09] px-6">
            <Brand />
          </div>

          <div className="cozy-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Workspace
            </p>

            <nav aria-label="Navigasi utama" className="space-y-1">
              {navigationItems.map((item) => (
                <NavigationLink key={item.label} item={item} activeTab={activeTab} />
              ))}
            </nav>

            {/* Viora AI — desktop */}
            <p className="mb-3 mt-8 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Asisten AI
            </p>
            <VioraSidebarCard />

            <div className="mt-8 rounded-2xl border border-white/[0.10] bg-white/[0.045] p-4">
              <div className="flex items-center gap-2 text-white/50">
                <MapPin className="h-3.5 w-3.5 text-[#E5A93C]" />

                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                  Cabang Saat Ini
                </span>
              </div>

              <p className="mt-3 text-sm font-medium text-white">{branchName}</p>

              <p className="mt-1 line-clamp-3 text-xs leading-5 text-white/55">{branchAddress}</p>

              {branch?.googleMapsUrl && (
                <a
                  href={branch.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#E5A93C] transition-colors hover:text-white"
                >
                  Lihat Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <div className="shrink-0 border-t border-white/[0.09] p-4">
            <div className="mb-3 rounded-xl px-2 py-2">
              <UserIdentity name={name} email={email} />
            </div>

            {isSuperAdmin ? (
              <Link
                href="/admin/super-admin"
                className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/65 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                <ArrowLeft size={18} strokeWidth={1.7} />
                Kembali ke Super Admin
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/65 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut size={18} strokeWidth={1.7} />
                {signingOut ? "Keluar..." : "Keluar dari akun"}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Global Header — Kopilogi Tasik · Contemporary Cozy */}
      <header className="sticky top-0 z-30 border-b border-[#E5A93C]/15 bg-[#344B3A]/95 text-white shadow-[0_8px_32px_rgba(30,45,33,0.16)] backdrop-blur-xl lg:ml-[260px]">
        <div className="flex min-h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Identitas halaman */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((current) => !current)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white lg:hidden"
              aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileOpen}
              aria-controls="cozy-mobile-navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <Command className="h-4 w-4 shrink-0 text-[#E5A93C]" />

                <Link
                  href="/admin/cabang-4"
                  className="text-white/55 transition-colors hover:text-white"
                >
                  Kopilogi
                </Link>

                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/30" />

                <span className="text-[#E5A93C]">Tasik</span>

                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/30" />

                <span className="truncate font-medium text-white/90">Sistem Manajemen</span>
              </div>

              <div className="mt-1.5 flex min-w-0 items-center gap-2">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E5A93C]/50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E5A93C]" />
                </span>

                <p className="truncate text-[10px] font-medium tracking-wide text-white/60 sm:text-xs">
                  {{
                    dashboard: "Dashboard Cabang",
                    menu: "Kelola Menu",
                    customers: "Kelola Pelanggan",
                    content: "Kelola Konten Website",
                    settings: "Pengaturan Cabang",
                    tables: "Pengaturan Meja",
                  }[activeTab] ?? "Sistem Manajemen Cabang"}
                </p>
              </div>
            </div>
          </div>

          {/* Informasi admin */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            {/* Pintasan Viora AI */}
            <a
              href={VIORA_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka Viora AI di tab baru"
              className="group/viora hidden items-center gap-2.5 rounded-xl border border-[#E5A93C]/30 bg-white/[0.07] py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5A93C]/60 hover:bg-white/[0.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/70 md:flex"
            >
              <VioraLogo size={30} />
              <span>Viora AI</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#E5A93C] transition-transform group-hover/viora:-translate-y-0.5 group-hover/viora:translate-x-0.5" />
            </a>

            <div className="hidden items-center gap-2 border-r border-white/10 pr-5 xl:flex">
              <Wifi className="h-4 w-4 text-[#E5A93C]" />

              <div>
                <p className="text-[10px] font-medium text-white/85">Panel Administrasi</p>

                <p className="mt-0.5 text-[9px] text-white/50">Contemporary Cozy</p>
              </div>
            </div>

            <div className="hidden min-w-0 text-right sm:block">
              <p className="max-w-[180px] truncate text-xs font-medium text-white/90">{name}</p>

              <p className="mt-1 text-[10px] text-white/55">Administrator Cabang 4</p>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5A93C]/25 bg-white/[0.07]">
              <CircleUserRound className="h-[18px] w-[18px] text-[#E5A93C]" />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Tutup menu navigasi"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 z-40 cursor-default bg-[#2C302E]/45 backdrop-blur-[2px] lg:hidden"
            />

            <motion.aside
              id="cozy-mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Menu navigasi Cabang 4"
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{
                duration: 0.24,
                ease: "easeOut",
              }}
              className="cozy-sidebar-scroll fixed inset-y-0 right-0 z-50 flex w-[min(88vw,360px)] flex-col overflow-y-auto overscroll-contain bg-[#344B3A] text-white shadow-2xl lg:hidden"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.09] px-5">
                <Brand mobile />

                <button
                  type="button"
                  onClick={closeMobileMenu}
                  aria-label="Tutup menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white/65 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 px-4 py-6">
                <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                  Workspace
                </p>

                <nav aria-label="Navigasi mobile" className="space-y-1">
                  {navigationItems.map((item) => (
                    <NavigationLink
                      key={item.label}
                      item={item}
                      activeTab={activeTab}
                      mobile
                      onNavigate={closeMobileMenu}
                    />
                  ))}
                </nav>

                {/* Viora AI — mobile */}
                <p className="mb-3 mt-7 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                  Asisten AI
                </p>
                <VioraSidebarCard onNavigate={closeMobileMenu} />

                <div className="mt-7 rounded-2xl border border-white/[0.10] bg-white/[0.045] p-4">
                  <div className="flex items-center gap-2 text-white/50">
                    <MapPin className="h-3.5 w-3.5 text-[#E5A93C]" />

                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                      Cabang Saat Ini
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-medium text-white">{branchName}</p>

                  <p className="mt-1 text-xs leading-5 text-white/55">{branchAddress}</p>

                  {branch?.googleMapsUrl && (
                    <a
                      href={branch.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeMobileMenu}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#E5A93C] hover:text-white"
                    >
                      Lihat Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="shrink-0 border-t border-white/[0.09] p-4">
                <div className="mb-3 rounded-xl px-2 py-2">
                  <UserIdentity name={name} email={email} mobile />
                </div>

                {isSuperAdmin ? (
                  <Link
                    href="/admin/super-admin"
                    onClick={closeMobileMenu}
                    className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/65 transition-colors hover:bg-white/[0.07] hover:text-white"
                  >
                    <ArrowLeft size={18} strokeWidth={1.7} />
                    Kembali ke Super Admin
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                    className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/65 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogOut size={18} strokeWidth={1.7} />
                    {signingOut ? "Keluar..." : "Keluar dari akun"}
                  </button>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="relative z-10 min-w-0 lg:pl-[260px]">{renderContent()}</main>
    </div>
  );
}
