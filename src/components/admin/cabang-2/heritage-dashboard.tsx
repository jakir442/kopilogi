"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Armchair,
  Bell,
  BookOpen,
  ChevronRight,
  Clock3,
  Coffee,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  MessageSquare,
  MonitorCog,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Users,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react";

import type { BranchDocument, WeeklyOpeningHours } from "@/features/branches/types";
import {
  WEEK_DAYS,
  getOpeningStatus,
  getTodayKey,
  resolveSchedule,
} from "@/features/branches/lib/opening-hours";

import {
  HeritageBranchSettings,
  type BranchSettingsValues,
} from "@/components/admin/cabang-2/branch-settings";

import { MenuManagement, type MenuData } from "@/features/menu/components/admin/menu-management";

import { CustomerManagement } from "@/features/customers/components/admin/customer-management";
import { ContentManagement } from "@/features/content/components/admin/content-management";

import { TableManagement } from "@/components/admin/cabang-2/table-management";
import type { TableData } from "@/features/tables/types/table.types";

type ActiveTab = "dashboard" | "menu" | "tables" | "customers" | "content" | "settings";

type HeritageDashboardProps = {
  name: string;
  email: string;
  branch: BranchDocument | null;
  menus: MenuData[];
  tables: TableData[];
  onSignOut: () => Promise<void>;
  isSuperAdmin?: boolean;
  activeTab?: ActiveTab;
  onSaveSettings?: (values: BranchSettingsValues) => Promise<{ success: boolean; message: string }>;
};

type NavigationItem = {
  label: string;
  description: string;
  icon: LucideIcon;
  href: string;
  tab: ActiveTab;
};

/**
 * Viora AI — platform pengelolaan chatbot Kopilogi.
 * Simpan logo di: /public/logo/viora-ai.png
 */
const VIORA_URL = "https://viora-ai-web.vercel.app/";
const VIORA_LOGO = "/logo/viora-ai.png";

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    description: "Ringkasan cabang",
    icon: LayoutDashboard,
    href: "/admin/cabang-2",
    tab: "dashboard",
  },
  {
    label: "Kelola Menu",
    description: "Daftar dan informasi menu",
    icon: UtensilsCrossed,
    href: "/admin/cabang-2?tab=menu",
    tab: "menu",
  },
  {
    label: "Pelanggan",
    description: "Ulasan dan interaksi pelanggan",
    icon: Users,
    href: "/admin/cabang-2?tab=customers",
    tab: "customers",
  },
  {
    label: "Konten Website",
    description: "Galeri, event, promosi, dan berita",
    icon: MonitorCog,
    href: "/admin/cabang-2?tab=content",
    tab: "content",
  },
  {
    label: "Pengaturan Meja",
    description: "Kelola meja, kapasitas, dan ketersediaan",
    icon: Armchair,
    href: "/admin/cabang-2?tab=tables",
    tab: "tables",
  },
  {
    label: "Pengaturan",
    description: "Jam operasional, kontak, dan kerja sama",
    icon: Settings2,
    href: "/admin/cabang-2?tab=settings",
    tab: "settings",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut" as const,
    },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

function NavigationLink({
  item,
  activeTab,
  onNavigate,
}: {
  item: NavigationItem;
  activeTab: ActiveTab;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const isActive = item.tab === activeTab;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 ${
        isActive
          ? "bg-[#49372A] text-[#FBF5EB] shadow-[0_8px_20px_rgba(73,55,42,0.12)]"
          : "text-[#76624F] hover:bg-[#F1E8DC] hover:text-[#49372A]"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          isActive ? "bg-[#604A37]" : "bg-[#F0E8DC]"
        }`}
      >
        <Icon size={18} strokeWidth={1.7} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{item.label}</p>
        <p className={`mt-0.5 text-[11px] ${isActive ? "text-[#D9CABB]" : "text-[#9A8975]"}`}>
          {item.description}
        </p>
      </div>

      <ChevronRight
        size={15}
        className={`transition-transform duration-200 ${
          isActive ? "text-[#D7C0A6]" : "text-[#B3A392] group-hover:translate-x-0.5"
        }`}
      />
    </Link>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7C5D] sm:text-xs">
      {children}
    </p>
  );
}

function DecorativeArch() {
  return (
    <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] overflow-hidden lg:block">
      <div className="absolute right-[-30px] top-1/2 h-[470px] w-[360px] -translate-y-1/2 rounded-t-[180px] border border-[#806348]/20" />
      <div className="absolute right-[35px] top-1/2 h-[390px] w-[300px] -translate-y-1/2 rounded-t-[150px] border border-[#806348]/20" />
      <div className="absolute right-[100px] top-1/2 h-[310px] w-[240px] -translate-y-1/2 rounded-t-[120px] border border-[#806348]/20" />
      <div className="absolute right-[165px] top-1/2 h-[225px] w-[175px] -translate-y-1/2 rounded-t-[90px] bg-[#76573D]/[0.07]" />
      <div className="absolute right-[88px] top-[18%] h-3 w-3 rounded-full bg-[#667451]/40" />
      <div className="absolute bottom-[21%] right-[195px] h-2 w-2 rounded-full bg-[#765239]/30" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Viora AI                                                           */
/* ------------------------------------------------------------------ */

/** Logo Viora AI dalam bingkai krem dengan cincin olive tipis. */
function VioraLogo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C9D1B5] bg-[#FBF8F2] shadow-[0_4px_14px_rgba(102,116,81,0.14)]"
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

/** Kartu ringkas Viora AI untuk sidebar desktop dan navigasi mobile. */
function VioraSidebarCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <a
      href={VIORA_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNavigate}
      className="group relative block overflow-hidden rounded-2xl border border-[#C9D1B5] bg-gradient-to-br from-[#EEF0E2] to-[#F6F2E8] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A9B58F] hover:shadow-[0_14px_30px_rgba(102,116,81,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#667451]/50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-t-[56px] border border-[#667451]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -top-8 h-20 w-16 rounded-t-[40px] border border-[#667451]/20"
      />

      <div className="relative flex items-center gap-3">
        <VioraLogo size={46} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-serif text-base font-semibold text-[#49372A]">
            Viora AI
            <span className="rounded-full border border-[#B9C4A0] bg-[#E5E8DA] px-2 py-0.5 font-sans text-[9px] font-semibold leading-none text-[#51603F]">
              Chatbot
            </span>
          </p>
          <p className="mt-1 text-[11px] leading-4 text-[#7B8566]">
            Kelola chatbot dan basis pengetahuan Kopilogi.
          </p>
        </div>
      </div>

      <div className="relative mt-3.5 flex items-center justify-between border-t border-[#C9D1B5]/70 pt-3 text-xs font-semibold text-[#51603F]">
        <span>Buka Viora AI</span>
        <ArrowUpRight
          size={16}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </div>
    </a>
  );
}

const VIORA_FEATURES = [
  {
    icon: MessageSquare,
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
    description: "Tentukan gaya bahasa dan batasan topik sesuai karakter Waroeng Kopilogi.",
  },
] as const;

/** Banner utama Viora AI di halaman dashboard. */
function VioraShowcase() {
  return (
    <motion.section
      variants={fadeUp}
      aria-labelledby="viora-heading"
      className="relative isolate overflow-hidden rounded-[28px] border border-[#C9D1B5] bg-[#EEF0E2] shadow-[0_16px_40px_rgba(76,90,50,0.08)]"
    >
      {/* Latar: lengkung khas heritage dalam nuansa olive */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-br from-[#E6EBD4] via-[#EEF0E2] to-[#F3EBDD]"
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[46%] overflow-hidden lg:block">
        <div className="absolute right-[-40px] top-1/2 h-[430px] w-[330px] -translate-y-1/2 rounded-t-[165px] border border-[#667451]/20" />
        <div className="absolute right-[20px] top-1/2 h-[350px] w-[270px] -translate-y-1/2 rounded-t-[135px] border border-[#667451]/20" />
        <div className="absolute right-[80px] top-1/2 h-[270px] w-[210px] -translate-y-1/2 rounded-t-[105px] bg-[#667451]/[0.07]" />
      </div>
      <div className="absolute bottom-0 left-0 h-1 w-28 bg-[#667451]" />

      <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
        {/* Kiri: penjelasan dan tautan */}
        <div className="relative z-10 p-6 sm:p-9 lg:p-11">
          <div className="flex items-center gap-3.5">
            <VioraLogo size={56} />
            <div>
              <SectionLabel>Asisten AI Kopilogi</SectionLabel>
              <h2
                id="viora-heading"
                className="mt-1 font-serif text-[28px] font-semibold leading-tight tracking-tight text-[#49372A] sm:text-[34px]"
              >
                Viora AI
              </h2>
            </div>
          </div>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#6F7A5A] sm:text-base sm:leading-8">
            Platform untuk mengelola chatbot Waroeng Kopilogi. Atur cara chatbot menjawab pelanggan
            dan jaga informasinya tetap akurat, semuanya dari satu tempat.
          </p>

          <ul className="mt-6 space-y-3.5">
            {VIORA_FEATURES.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9D1B5] bg-[#FBF8F2] text-[#667451]">
                  <Icon size={18} strokeWidth={1.7} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#49372A]">{title}</p>
                  <p className="mt-0.5 text-sm leading-5 text-[#7F8A69]">{description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={VIORA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#667451] px-5 py-3 text-sm font-semibold text-[#FBF8F2] shadow-[0_10px_24px_rgba(102,116,81,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#566244] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#667451]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EEF0E2]"
            >
              <Sparkles size={17} />
              Buka Viora AI
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5"
              />
            </a>
            <span className="inline-flex items-center gap-2 text-xs text-[#8A9474]">
              <ExternalLink size={14} strokeWidth={1.7} />
              Terbuka di tab baru
            </span>
          </div>
        </div>

        {/* Kanan: contoh percakapan chatbot */}
        <div className="relative hidden items-center justify-center p-9 lg:flex">
          <div className="relative w-full max-w-[350px] rounded-2xl border border-[#DCCAB3] bg-[#FBF8F2] p-4 shadow-[0_18px_44px_rgba(76,53,32,0.12)]">
            <div className="flex items-center gap-3 border-b border-[#E7DCCB] pb-3">
              <VioraLogo size={34} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#49372A]">Viora AI</p>
                <p className="flex items-center gap-1.5 text-[11px] text-[#667451]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#667451]" />
                  Siap menjawab
                </p>
              </div>
              <span className="text-[10px] text-[#A18A72]">Contoh percakapan</span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-[#49372A] px-3.5 py-2.5 text-sm text-[#FBF5EB]">
                Hari ini buka sampai jam berapa?
              </div>
              <div className="w-fit max-w-[88%] rounded-2xl rounded-bl-md border border-[#C9D1B5] bg-[#EEF0E2] px-3.5 py-2.5 text-sm leading-5 text-[#4D5A3C]">
                Waroeng Kopilogi buka sampai pukul 22.00 malam ini. Mau saya bantu pilihkan menu?
              </div>
              <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#E1D6C5] bg-[#F8F2E9] px-3.5 py-3">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="h-1.5 w-1.5 rounded-full bg-[#667451]"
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

export function HeritageDashboard({
  name,
  email,
  branch,
  menus,
  tables,
  onSignOut,
  isSuperAdmin = false,
  activeTab = "dashboard",
  onSaveSettings,
}: HeritageDashboardProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [showAllDays, setShowAllDays] = useState(false);

  const firstName = name.trim().split(/\s+/)[0] || "Admin";
  const branchName = branch?.name ?? "Waroeng Kopilogi";
  const branchAddress = branch?.address ?? "Informasi alamat belum tersedia";

  const branchView = branch as
    | (BranchDocument & {
        weeklyOpeningHours?: WeeklyOpeningHours;
        openingTime?: string;
        closingTime?: string;
        partnerships?: { name: string; url?: string }[];
      })
    | null;

  const openingSource = {
    weekly: branchView?.weeklyOpeningHours,
    openingTime: branchView?.openingTime,
    closingTime: branchView?.closingTime,
  };

  const schedule = resolveSchedule(openingSource);
  const hasWeeklySchedule = Boolean(branchView?.weeklyOpeningHours);
  const openingStatus = now ? getOpeningStatus(openingSource, now) : null;
  const todayKey = now ? getTodayKey(now) : null;
  const partnerships = branchView?.partnerships ?? [];

  const todaySchedule = schedule && todayKey ? schedule[todayKey] : null;

  const openDaysCount = schedule ? WEEK_DAYS.filter(({ key }) => schedule[key].isOpen).length : 0;

  const closedDaysCount = schedule ? WEEK_DAYS.length - openDaysCount : 0;

  const todayDateLabel = now
    ? now.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Memuat tanggal...";

  const visibleDays = schedule
    ? showAllDays
      ? WEEK_DAYS
      : WEEK_DAYS.filter((day) => day.key === todayKey)
    : [];

  const formatTime = (value: string) => value.replace(":", ".");

  useEffect(() => {
    const initialUpdate = setTimeout(() => setNow(new Date()), 0);
    const timer = setInterval(() => setNow(new Date()), 60_000);

    return () => {
      clearTimeout(initialUpdate);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove("hallway-theme", "cozy-theme");
    root.classList.add("heritage-theme");

    return () => {
      root.classList.remove("heritage-theme");
    };
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleSignOut = () => {
    closeMobileMenu();
    void onSignOut();
  };

  const activeTabLabel: Record<ActiveTab, string> = {
    dashboard: "Panel Administrasi Cabang 2",
    menu: "Pengelolaan Menu",
    tables: "Pengaturan Meja",
    customers: "Pengelolaan Pelanggan",
    content: "Pengelolaan Konten Website",
    settings: "Pengaturan Cabang",
  };

  const accountActions = isSuperAdmin ? (
    <Link
      href="/admin/super-admin"
      onClick={closeMobileMenu}
      className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-[#765239] transition-colors hover:bg-[#F0E6D8] hover:text-[#49372A]"
    >
      <ArrowLeft size={18} strokeWidth={1.7} />
      Kembali ke Super Admin
    </Link>
  ) : (
    <button
      type="button"
      onClick={handleSignOut}
      className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-[#816A55] transition-colors hover:bg-[#F0E6D8] hover:text-[#49372A]"
    >
      <LogOut size={18} strokeWidth={1.7} />
      Keluar dari akun
    </button>
  );

  const sidebarNavigation = (
    <nav className="space-y-1.5">
      {navigationItems.map((item) => (
        <NavigationLink
          key={item.label}
          item={item}
          activeTab={activeTab}
          onNavigate={closeMobileMenu}
        />
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#49372A] selection:bg-[#B99A72]/30">
      {/* Background dekoratif */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-32 top-[-180px] h-[420px] w-[420px] rounded-full bg-[#D9C5AA]/20 blur-3xl" />
        <div className="absolute -right-32 bottom-[-180px] h-[420px] w-[420px] rounded-full bg-[#89936D]/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:radial-gradient(#49372A_0.8px,transparent_0.8px)] [background-size:20px_20px]" />
      </div>

      {/* Navigasi mobile */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${
          isMobileMenuOpen ? "visible" : "pointer-events-none invisible"
        }`}
        aria-hidden={!isMobileMenuOpen}
      >
        <button
          type="button"
          aria-label="Tutup navigasi"
          tabIndex={isMobileMenuOpen ? 0 : -1}
          onClick={closeMobileMenu}
          className={`absolute inset-0 h-full w-full cursor-default bg-[#30251C]/45 backdrop-blur-[2px] transition-opacity duration-300 ${
            isMobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          id="heritage-mobile-navigation"
          aria-label="Navigasi Cabang 2"
          role="dialog"
          aria-modal={isMobileMenuOpen ? true : undefined}
          inert={!isMobileMenuOpen}
          className={`kopilogi-heritage-scroll absolute inset-y-0 left-0 flex w-[min(310px,88vw)] flex-col overflow-y-auto border-r border-[#DED3C3] bg-[#FBF8F2] px-5 py-6 shadow-2xl transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/admin/cabang-2"
              onClick={closeMobileMenu}
              className="flex items-center gap-3"
            >
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f5d7be]">
                <Image
                  src="/logo/kopilogi-no-bg.png"
                  alt="Logo Kopilogi"
                  fill
                  sizes="40px"
                  className="object-contain p-1"
                  priority
                />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#FBF8F2] bg-[#667451]" />
              </div>

              <div className="min-w-0">
                <p className="font-serif text-[16px] font-bold text-[#49372A]">Waroeng Kopilogi</p>
                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#9A7C5D]">
                  Cabang Heritage
                </p>
              </div>
            </Link>

            <button
              type="button"
              aria-label="Tutup navigasi"
              onClick={closeMobileMenu}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DED3C3] text-[#49372A] transition-colors hover:bg-[#EFE5D7]"
            >
              <X size={19} />
            </button>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#DDCEBB] bg-[#F1E7D8]">
            <div className="h-1 bg-[#765239]" />
            <div className="p-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#667451]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#806B55]">
                  Cabang Aktif
                </span>
              </div>
              <p className="mt-3 font-serif text-lg font-semibold text-[#49372A]">Cabang 2</p>
              <p className="mt-1 text-xs leading-relaxed text-[#88745E]">{branchName}</p>
            </div>
          </div>

          <div className="mt-8">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#AA9278]">
              Navigasi
            </p>
            {sidebarNavigation}
          </div>

          {/* Viora AI — mobile */}
          <div className="mt-8">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#AA9278]">
              Asisten AI
            </p>
            <VioraSidebarCard onNavigate={closeMobileMenu} />
          </div>

          <div className="mt-auto pt-8">
            <div className="rounded-2xl border border-[#DDD0BE] bg-[#F7F1E8] p-4">
              <div className="flex items-center gap-2 text-[#667451]">
                <ShieldCheck size={17} strokeWidth={1.7} />
                <span className="text-xs font-semibold">Akses Terproteksi</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[#8C7A66]">
                Akun hanya dapat mengelola data sesuai kewenangan cabang.
              </p>
            </div>
            {accountActions}
          </div>
        </aside>
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar desktop */}
        <aside className="kopilogi-heritage-scroll fixed inset-y-0 left-0 z-40 hidden h-screen w-[280px] flex-col overflow-y-auto border-r border-[#DED3C3] bg-[#FBF8F2] px-5 py-7 lg:flex">
          <Link href="/admin/cabang-2" className="group flex items-center gap-3 px-2">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f5d7be]">
              <Image
                src="/logo/kopilogi-no-bg.png"
                alt="Logo Kopilogi"
                fill
                sizes="40px"
                className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                priority
              />
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#FBF8F2] bg-[#667451]" />
            </div>

            <div className="min-w-0">
              <p className="font-serif text-[16px] font-bold tracking-tight text-[#49372A]">
                Waroeng Kopilogi
              </p>
              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-[#9A7C5D]">
                Cabang Heritage
              </p>
            </div>
          </Link>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[#DDCEBB] bg-[#F1E7D8]">
            <div className="h-1 bg-[#765239]" />
            <div className="p-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#667451]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#806B55]">
                  Cabang Aktif
                </span>
              </div>
              <p className="mt-3 font-serif text-lg font-semibold text-[#49372A]">Cabang 2</p>
              <p className="mt-1 text-xs leading-relaxed text-[#88745E]">{branchName}</p>
            </div>
          </div>

          <div className="mt-9">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#AA9278]">
              Navigasi
            </p>
            <nav className="space-y-1.5">
              {navigationItems.map((item) => (
                <NavigationLink key={item.label} item={item} activeTab={activeTab} />
              ))}
            </nav>
          </div>

          {/* Viora AI — desktop */}
          <div className="mt-8">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#AA9278]">
              Asisten AI
            </p>
            <VioraSidebarCard />
          </div>

          <div className="mt-auto pt-8">
            <div className="rounded-2xl border border-[#DDD0BE] bg-[#F7F1E8] p-4">
              <div className="flex items-center gap-2 text-[#667451]">
                <ShieldCheck size={17} strokeWidth={1.7} />
                <span className="text-xs font-semibold">Akses Terproteksi</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[#8C7A66]">
                Akun hanya dapat mengelola data sesuai kewenangan cabang.
              </p>
            </div>
            {isSuperAdmin ? (
              <Link
                href="/admin/super-admin"
                className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#765239] transition-colors hover:bg-[#F0E6D8]"
              >
                <ArrowLeft size={18} strokeWidth={1.7} />
                Kembali ke Super Admin
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#816A55] transition-colors hover:bg-[#F0E6D8]"
              >
                <LogOut size={18} strokeWidth={1.7} />
                Keluar dari akun
              </button>
            )}
          </div>
        </aside>

        {/* Konten utama */}
        <main className="min-w-0 flex-1 lg:ml-[280px]">
          {/* Header mobile */}
          <header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-3 border-b border-[#DED3C3]/80 bg-[#F8F4EC]/95 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Buka navigasi"
                aria-expanded={isMobileMenuOpen}
                aria-controls="heritage-mobile-navigation"
                onClick={() => setIsMobileMenuOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DED3C3] bg-[#FBF8F2] text-[#49372A] transition-colors hover:bg-[#EFE5D7]"
              >
                <MenuIcon size={20} strokeWidth={1.8} />
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#49372A]">{branchName}</p>
                <p className="mt-0.5 truncate text-xs text-[#927D67]">
                  {activeTabLabel[activeTab]}
                </p>
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4C1A9] bg-[#E9D9C4] font-serif text-base font-bold text-[#49372A]">
              {firstName.charAt(0).toUpperCase()}
            </div>
          </header>

          {/* Header desktop */}
          <header className="sticky top-0 z-30 hidden min-h-[76px] items-center justify-between border-b border-[#DED3C3]/80 bg-[#F8F4EC]/90 px-8 backdrop-blur-xl lg:flex lg:px-10">
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-[#49372A]">{branchName}</p>
              <p className="mt-0.5 text-xs text-[#927D67]">{activeTabLabel[activeTab]}</p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {/* Pintasan Viora AI */}
              <a
                href={VIORA_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka Viora AI di tab baru"
                className="group/viora flex items-center gap-2.5 rounded-xl border border-[#C9D1B5] bg-[#EEF0E2] py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-[#51603F] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A9B58F] hover:bg-[#E5E8DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#667451]/50"
              >
                <VioraLogo size={30} />
                <span>Viora AI</span>
                <ArrowUpRight
                  size={14}
                  className="text-[#7B8566] transition-transform group-hover/viora:-translate-y-0.5 group-hover/viora:translate-x-0.5"
                />
              </a>

              <div className="mx-1 h-8 w-px bg-[#DED3C3]" />

              <div className="text-right">
                <p className="text-sm font-semibold text-[#49372A]">{name}</p>
                <p className="mt-0.5 max-w-[190px] truncate text-xs text-[#927D67]">{email}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4C1A9] bg-[#E9D9C4] font-serif text-base font-bold text-[#49372A]">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <button
                type="button"
                aria-label="Notifikasi"
                title="Notifikasi"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DED3C3] bg-[#FBF8F2] text-[#806B55] transition-colors hover:bg-[#EFE5D7]"
              >
                <Bell size={18} strokeWidth={1.7} />
              </button>
            </div>
          </header>

          {/* Pengelolaan menu */}
          {activeTab === "menu" ? (
            <MenuManagement
              initialMenus={menus}
              branchId={branch?._id ? String(branch._id) : undefined}
              theme="traditional-heritage"
            />
          ) : activeTab === "tables" ? (
            <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
              <div className="mb-6 rounded-2xl border border-[#DCCAB3] bg-[#EFE3D2] p-5 sm:p-7">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#49372A] text-[#F5EBDD]">
                    <Armchair size={23} strokeWidth={1.7} />
                  </div>
                  <div>
                    <SectionLabel>Pengelolaan Area Duduk</SectionLabel>
                    <h1 className="mt-2 font-serif text-2xl font-semibold text-[#49372A] sm:text-3xl">
                      Pengaturan Meja
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#79634D]">
                      Kelola nomor meja, kapasitas tempat duduk, fasilitas, dan ketersediaan meja
                      Waroeng Kopilogi dalam satu tempat.
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#DED1BF] bg-[#FBF8F2]">
                <TableManagement
                  branchSlug="cabang-2"
                  branchName={branchName}
                  initialTables={tables}
                />
              </div>
            </div>
          ) : activeTab === "customers" ? (
            <CustomerManagement
              branchId={branch?._id ? String(branch._id) : undefined}
              branchSlug="cabang-2"
              branchName={branchName}
            />
          ) : activeTab === "content" ? (
            <ContentManagement
              branchId={branch?._id ? String(branch._id) : undefined}
              branchSlug="cabang-2"
              branchName={branchName}
            />
          ) : activeTab === "settings" ? (
            <HeritageBranchSettings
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
          ) : (
            /* Dashboard utama */
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="mx-auto max-w-[1500px] space-y-8 px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10"
            >
              <motion.section
                variants={fadeUp}
                className="relative isolate overflow-hidden rounded-[28px] border border-[#D6C2A7] bg-[#E9D9C3] shadow-[0_16px_40px_rgba(76,53,32,0.07)]"
              >
                <DecorativeArch />
                <div className="absolute bottom-0 left-0 h-1 w-28 bg-[#765239]" />
                <div className="relative z-10 max-w-3xl px-6 py-9 sm:px-9 sm:py-11 lg:px-11 lg:py-14">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#B99A76]/50 bg-[#F8F0E4]/70 px-3.5 py-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#667451]" />
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#705B46] sm:text-[10px]">
                      Traditional Heritage · Cabang 02
                    </span>
                  </div>

                  <h1 className="mt-6 max-w-2xl font-serif text-[34px] font-semibold leading-[1.1] tracking-tight text-[#49372A] sm:text-[42px] lg:text-[52px]">
                    Merawat Tradisi,
                    <br />
                    Menyajikan Cerita.
                  </h1>

                  <p className="mt-5 max-w-xl text-sm leading-7 text-[#735E49] sm:text-base sm:leading-8">
                    Selamat datang, {firstName}. Kelola informasi Waroeng Kopilogi dengan suasana
                    yang hangat, klasik, dan tetap relevan dengan pengalaman pelanggan masa kini.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href="/admin/cabang-2?tab=menu"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#49372A] px-5 py-3 text-sm font-semibold text-[#FFF8EE] transition-all hover:-translate-y-0.5 hover:bg-[#604836]"
                    >
                      <UtensilsCrossed size={17} />
                      Kelola Menu
                      <ArrowRight size={16} />
                    </Link>
                    <Link
                      href="/admin/cabang-2?tab=tables"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#CDB69A] bg-[#F8F0E4]/70 px-4 py-3 text-sm font-medium text-[#725C47] transition-all hover:-translate-y-0.5 hover:bg-[#F8F0E4]"
                    >
                      <Armchair size={17} />
                      Pengaturan Meja
                    </Link>
                    <Link
                      href="/admin/cabang-2?tab=customers"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#CDB69A] bg-[#F8F0E4]/70 px-4 py-3 text-sm font-medium text-[#725C47] transition-all hover:-translate-y-0.5 hover:bg-[#F8F0E4]"
                    >
                      <Users size={16} />
                      Lihat Pelanggan
                    </Link>
                    <a
                      href={VIORA_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#A9B58F] bg-[#E5E8DA]/80 px-4 py-3 text-sm font-semibold text-[#51603F] transition-all hover:-translate-y-0.5 hover:bg-[#E5E8DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#667451]/50"
                    >
                      <Sparkles size={16} />
                      Buka Viora AI
                      <ArrowUpRight size={15} />
                    </a>
                  </div>
                </div>
              </motion.section>

              <motion.section variants={fadeUp}>
                <SectionLabel>Ringkasan Pengelolaan</SectionLabel>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-serif text-[27px] font-semibold tracking-tight text-[#49372A] sm:text-[32px]">
                      Semua berawal dari sini.
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#8A7762]">
                      Kelola informasi yang menjadi wajah digital Waroeng Kopilogi.
                    </p>
                  </div>
                  <div className="w-fit rounded-full border border-[#DCCDBA] bg-[#FBF8F2] px-3.5 py-2 text-xs font-medium text-[#806B55]">
                    Panel Cabang 2
                  </div>
                </div>
              </motion.section>

              <motion.section
                variants={staggerContainer}
                className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              >
                {[
                  {
                    title: "Informasi Menu",
                    description:
                      "Kelola daftar menu dan informasi produk yang ditampilkan kepada pelanggan.",
                    href: "/admin/cabang-2?tab=menu",
                    icon: UtensilsCrossed,
                    color: "bg-[#EEE2D2] text-[#755339]",
                  },
                  {
                    title: "Pengaturan Meja",
                    description:
                      "Atur nomor meja, kapasitas, fasilitas, dan status ketersediaan meja.",
                    href: "/admin/cabang-2?tab=tables",
                    icon: Armchair,
                    color: "bg-[#E5E8DA] text-[#667451]",
                  },
                  {
                    title: "Pelanggan",
                    description: "Kelola interaksi pelanggan, moderasi ulasan, dan pantau rating.",
                    href: "/admin/cabang-2?tab=customers",
                    icon: Users,
                    color: "bg-[#E5E8DA] text-[#667451]",
                  },
                  {
                    title: "Konten Website",
                    description:
                      "Kelola galeri, agenda kegiatan, promosi, berita, dan highlight media sosial.",
                    href: "/admin/cabang-2?tab=content",
                    icon: MonitorCog,
                    color: "bg-[#E8DDD0] text-[#755339]",
                  },
                  {
                    title: "Pengaturan Cabang",
                    description:
                      "Perbarui informasi cabang, kontak, jam operasional, dan media kerja sama.",
                    href: "/admin/cabang-2?tab=settings",
                    icon: Settings2,
                    color: "bg-[#EEE2D2] text-[#755339]",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <motion.article
                      key={item.title}
                      variants={fadeUp}
                      className="group rounded-2xl border border-[#E0D4C3] bg-[#FBF8F2] p-5 shadow-[0_5px_18px_rgba(76,53,32,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C8B08F] hover:shadow-[0_14px_30px_rgba(76,53,32,0.07)] sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                        >
                          <Icon size={22} strokeWidth={1.6} />
                        </div>
                        <ArrowRight
                          size={18}
                          className="text-[#B09A82] transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </div>

                      <h3 className="mt-5 text-lg font-semibold text-[#49372A]">{item.title}</h3>
                      <p className="mt-2 min-h-[48px] text-sm leading-6 text-[#88745F]">
                        {item.description}
                      </p>
                      <Link
                        href={item.href}
                        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#755339] transition-colors hover:text-[#49372A]"
                      >
                        Buka pengelolaan
                        <ChevronRight size={16} />
                      </Link>
                    </motion.article>
                  );
                })}
              </motion.section>

              {/* Viora AI showcase */}
              <VioraShowcase />

              <motion.section variants={fadeUp} className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
                <div className="relative overflow-hidden rounded-2xl border border-[#DCCAB3] bg-[#EFE3D2] p-6 sm:p-8">
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full border border-[#806348]/10" />
                  <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full border border-[#806348]/10" />
                  <div className="relative">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <SectionLabel>Karakter Cabang</SectionLabel>
                        <h2 className="mt-2 font-serif text-[25px] font-semibold text-[#49372A] sm:text-[29px]">
                          Hangat, klasik, dan dekat.
                        </h2>
                      </div>
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#49372A] text-[#F5EBDD]">
                        <BookOpen size={20} strokeWidth={1.6} />
                      </div>
                    </div>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-[#79634D]">
                      Identitas visual Cabang 2 terinspirasi suasana tradisional yang hangat:
                      dinding cream, elemen kayu, aksen charcoal, dan sentuhan hijau alami.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-2.5">
                      {[
                        { label: "Cream", color: "bg-[#F3EBDD]" },
                        { label: "Kayu", color: "bg-[#765239]" },
                        { label: "Charcoal", color: "bg-[#292722]" },
                        { label: "Olive", color: "bg-[#667451]" },
                      ].map((item) => (
                        <span
                          key={item.label}
                          className="inline-flex items-center gap-2 rounded-full border border-[#D8C5AC] bg-[#F8F0E4]/80 px-3.5 py-2 text-xs font-medium text-[#705B46]"
                        >
                          <span
                            className={`h-3.5 w-3.5 rounded-full border border-black/10 ${item.color}`}
                          />
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#DDD0BE] bg-[#FBF8F2] p-6 sm:p-8">
                  <SectionLabel>Status Cabang</SectionLabel>
                  <div className="mt-5 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5E8DA] text-[#667451]">
                      <ShieldCheck size={22} strokeWidth={1.6} />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-[#49372A]">Cabang Aktif</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#667451]" />
                        <span className="text-xs text-[#88745F]">Panel cabang tersedia</span>
                      </div>
                    </div>
                  </div>
                  <div className="my-6 h-px bg-[#E3D7C6]" />
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A18A72]">
                        Nama Cabang
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-[#5E4A38]">{branchName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A18A72]">
                        Konsep
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-[#5E4A38]">
                        Traditional Heritage
                      </p>
                    </div>
                  </div>
                </div>
              </motion.section>

              <motion.section variants={fadeUp} className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#DED1BF] bg-[#FBF8F2] p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8DDD0] text-[#755339]">
                      <Store size={20} strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0">
                      <SectionLabel>Informasi Cabang</SectionLabel>
                      <h3 className="mt-2 text-lg font-semibold text-[#49372A]">{branchName}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#88745F]">{branchAddress}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5 border-t border-[#E3D7C6] pt-5 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A18A72]">
                        Konsep Cabang
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-[#5E4A38]">
                        Traditional Heritage
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A18A72]">
                        Status Operasional
                      </p>
                      {openingStatus ? (
                        <p
                          className={`mt-1.5 text-sm font-semibold ${openingStatus.isOpen ? "text-[#51603F]" : "text-[#A8584A]"}`}
                        >
                          {openingStatus.label} · {openingStatus.detail}
                        </p>
                      ) : (
                        <p className="mt-1.5 text-sm font-medium text-[#A18A72]">
                          {schedule ? "Memuat status..." : "Jadwal belum diatur"}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A18A72]">
                        Nomor Kontak
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-[#5E4A38]">
                        {branch?.phone || "Belum diatur"}
                      </p>
                    </div>
                  </div>

                  {branch?.googleMapsUrl && (
                    <a
                      href={branch.googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#755339] transition-colors hover:text-[#49372A]"
                    >
                      Buka lokasi di Google Maps
                      <ExternalLink size={15} strokeWidth={1.7} />
                    </a>
                  )}
                </div>

                <div className="rounded-2xl border border-[#DED1BF] bg-[#F8F2E9] p-5 sm:p-7">
                  <SectionLabel>Informasi Sistem</SectionLabel>
                  <h3 className="mt-2 text-lg font-semibold text-[#49372A]">
                    Ruang kerja Cabang 2
                  </h3>
                  <div className="mt-5 space-y-3">
                    {[
                      { label: "Akses akun", status: "Terverifikasi", icon: ShieldCheck },
                      { label: "Dashboard", status: "Aktif", icon: LayoutDashboard },
                      { label: "Pengaturan meja", status: "Tersedia", icon: Armchair },
                      { label: "Pelanggan", status: "Aktif", icon: Users },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#E1D6C5] bg-[#FBF8F2] px-4 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <Icon size={17} strokeWidth={1.7} className="shrink-0 text-[#667451]" />
                            <span className="truncate text-sm text-[#725D48]">{item.label}</span>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-[#667451]">
                            {item.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.section>

              <motion.section variants={fadeUp} className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#DED1BF] bg-[#FBF8F2] p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8DDD0] text-[#755339]">
                        <Clock3 size={20} strokeWidth={1.6} />
                      </div>

                      <div>
                        <SectionLabel>Jadwal Operasional</SectionLabel>
                        <h3 className="mt-2 text-lg font-semibold text-[#49372A]">
                          Jam operasional
                        </h3>
                        <p className="mt-1 text-xs text-[#88745F]">
                          Informasi waktu operasional Waroeng Kopilogi.
                        </p>
                      </div>
                    </div>

                    {schedule && (
                      <button
                        type="button"
                        onClick={() => setShowAllDays((current) => !current)}
                        aria-expanded={showAllDays}
                        className="shrink-0 rounded-lg border border-[#D8C5AC] bg-[#F8F2E9] px-3 py-2 text-xs font-semibold text-[#755339] transition-colors hover:bg-[#EFE5D7]"
                      >
                        {showAllDays ? "Ringkas" : "Lihat semua"}
                      </button>
                    )}
                  </div>

                  {schedule ? (
                    <>
                      {/* Ringkasan hari ini */}
                      <div className="mt-6 overflow-hidden rounded-2xl border border-[#D8C5AC] bg-[#F1E7D8]">
                        <div className="flex items-center justify-between gap-3 border-b border-[#D8C5AC] px-4 py-3">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A7156]">
                              Hari Ini
                            </p>
                            <p className="mt-1 text-sm font-semibold capitalize text-[#49372A]">
                              {todayDateLabel}
                            </p>
                          </div>

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBF8F2] text-[#755339]">
                            <Clock3 size={19} strokeWidth={1.7} />
                          </div>
                        </div>

                        <div className="p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-xs text-[#88745F]">Jam operasional hari ini</p>

                              <p className="mt-2 font-serif text-2xl font-semibold text-[#49372A]">
                                {todaySchedule?.isOpen
                                  ? `${formatTime(todaySchedule.open)} – ${formatTime(todaySchedule.close)}`
                                  : "Tutup"}
                              </p>
                            </div>

                            {openingStatus ? (
                              <span
                                className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${
                                  openingStatus.isOpen
                                    ? "border-[#C5D0B7] bg-[#E5E8DA] text-[#51603F]"
                                    : "border-[#E0C8BB] bg-[#F5E6DD] text-[#A8584A]"
                                }`}
                              >
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    openingStatus.isOpen ? "bg-[#667451]" : "bg-[#B86B57]"
                                  }`}
                                />
                                {openingStatus.label}
                              </span>
                            ) : (
                              <span className="rounded-full border border-[#D8C5AC] bg-[#FBF8F2] px-3 py-2 text-xs font-medium text-[#88745F]">
                                Memuat status...
                              </span>
                            )}
                          </div>

                          {openingStatus && (
                            <p className="mt-3 text-xs leading-5 text-[#79634D]">
                              {openingStatus.detail}
                            </p>
                          )}

                          {!hasWeeklySchedule && (
                            <p className="mt-3 border-t border-[#D8C5AC] pt-3 text-xs leading-5 text-[#8A7156]">
                              Jadwal ini menggunakan pengaturan jam operasional lama. Perbarui
                              jadwal mingguan melalui menu Pengaturan agar jam setiap hari dapat
                              dikelola secara terpisah.
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Ringkasan mingguan */}
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-[#D7DDCB] bg-[#F0F1E9] p-4">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#667451]" />
                            <p className="text-xs font-medium text-[#687452]">Hari Buka</p>
                          </div>

                          <p className="mt-2 font-serif text-3xl font-semibold text-[#49372A]">
                            {openDaysCount}
                            <span className="ml-1 text-sm font-medium text-[#88745F]">hari</span>
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#E1D1C4] bg-[#F7ECE5] p-4">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#B86B57]" />
                            <p className="text-xs font-medium text-[#A16F5D]">Hari Tutup</p>
                          </div>

                          <p className="mt-2 font-serif text-3xl font-semibold text-[#49372A]">
                            {closedDaysCount}
                            <span className="ml-1 text-sm font-medium text-[#88745F]">hari</span>
                          </p>
                        </div>
                      </div>

                      {/* Daftar jadwal */}
                      <div className="mt-6">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h4 className="text-sm font-semibold text-[#49372A]">
                              Jadwal Mingguan
                            </h4>
                            <p className="mt-1 text-xs text-[#88745F]">
                              {showAllDays
                                ? "Jadwal operasional untuk seluruh hari."
                                : "Jadwal operasional hari ini."}
                            </p>
                          </div>

                          <span className="shrink-0 rounded-full border border-[#D8C5AC] bg-[#F8F2E9] px-3 py-1.5 text-[10px] font-semibold text-[#806B55]">
                            {showAllDays ? "7 Hari" : "Hari Ini"}
                          </span>
                        </div>

                        <ul className="mt-4 space-y-2">
                          {visibleDays.map(({ key, label }) => {
                            const day = schedule[key];
                            const isToday = key === todayKey;

                            return (
                              <li
                                key={key}
                                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                                  isToday
                                    ? "border-[#B99A76] bg-[#F1E7D8]"
                                    : "border-[#E1D6C5] bg-[#F8F2E9]"
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${
                                      day.isOpen ? "bg-[#667451]" : "bg-[#B86B57]"
                                    }`}
                                  />

                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#49372A]">{label}</p>

                                    {isToday && (
                                      <p className="mt-0.5 text-[10px] font-semibold text-[#8A6848]">
                                        Hari ini
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="shrink-0 text-right">
                                  <p
                                    className={`text-sm ${
                                      day.isOpen
                                        ? "font-semibold text-[#5E4A38]"
                                        : "font-medium text-[#A18A72]"
                                    }`}
                                  >
                                    {day.isOpen
                                      ? `${formatTime(day.open)} – ${formatTime(day.close)}`
                                      : "Tutup"}
                                  </p>

                                  <p
                                    className={`mt-0.5 text-[10px] ${
                                      day.isOpen ? "text-[#667451]" : "text-[#A18A72]"
                                    }`}
                                  >
                                    {day.isOpen ? "Beroperasi" : "Tidak beroperasi"}
                                  </p>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </>
                  ) : (
                    <div className="mt-6 rounded-xl border border-dashed border-[#D8C5AC] bg-[#F8F2E9] px-4 py-7 text-center">
                      <Clock3 size={26} strokeWidth={1.5} className="mx-auto text-[#A18A72]" />

                      <p className="mt-3 text-sm font-semibold text-[#49372A]">
                        Jadwal operasional belum tersedia
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#88745F]">
                        Atur jam operasional melalui menu Pengaturan Cabang untuk menampilkan status
                        buka dan jadwal mingguan.
                      </p>

                      <Link
                        href="/admin/cabang-2?tab=settings"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#49372A] px-4 py-2.5 text-xs font-semibold text-[#FFF8EE] transition-colors hover:bg-[#604836]"
                      >
                        Atur Jam Operasional
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#DED1BF] bg-[#F8F2E9] p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8DDD0] text-[#755339]">
                      <ExternalLink size={20} strokeWidth={1.6} />
                    </div>
                    <div>
                      <SectionLabel>Media Kerja Sama</SectionLabel>
                      <h3 className="mt-2 text-lg font-semibold text-[#49372A]">
                        Platform partner
                      </h3>
                    </div>
                  </div>

                  {partnerships.length > 0 ? (
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {partnerships.map((partner) =>
                        partner.url ? (
                          <a
                            key={`${partner.name}-${partner.url}`}
                            href={partner.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-[#D8C5AC] bg-[#FBF8F2] px-3.5 py-2 text-xs font-medium text-[#705B46] hover:bg-[#EFE5D7]"
                          >
                            {partner.name}
                            <ExternalLink size={13} strokeWidth={1.7} />
                          </a>
                        ) : (
                          <span
                            key={partner.name}
                            className="inline-flex items-center rounded-full border border-[#D8C5AC] bg-[#FBF8F2] px-3.5 py-2 text-xs font-medium text-[#705B46]"
                          >
                            {partner.name}
                          </span>
                        ),
                      )}
                    </div>
                  ) : (
                    <p className="mt-5 rounded-xl border border-dashed border-[#D8C5AC] px-4 py-5 text-center text-sm text-[#88745F]">
                      Belum ada media kerja sama.
                    </p>
                  )}
                </div>
              </motion.section>

              <motion.section
                variants={fadeUp}
                className="rounded-2xl border border-[#DED1BF] bg-[#F8F2E9] p-5 sm:p-7"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8DDD0] text-[#755339]">
                      <Coffee size={20} strokeWidth={1.6} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#49372A]">
                        Jaga informasi tetap akurat.
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#88745F] sm:text-sm">
                        Pastikan data menu, meja, lokasi, dan informasi cabang sesuai sebelum
                        ditampilkan kepada pelanggan.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/admin/cabang-2?tab=menu"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#CDB99E] bg-[#FBF8F2] px-4 py-2.5 text-sm font-semibold text-[#6F543C] hover:bg-[#EFE5D7]"
                    >
                      Periksa Menu
                      <ArrowRight size={15} />
                    </Link>
                    <Link
                      href="/admin/cabang-2?tab=tables"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#CDB99E] bg-[#FBF8F2] px-4 py-2.5 text-sm font-semibold text-[#6F543C] hover:bg-[#EFE5D7]"
                    >
                      Pengaturan Meja
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </motion.section>

              <motion.footer
                variants={fadeUp}
                className="flex flex-col gap-3 border-t border-[#DED3C3] pt-5 text-xs text-[#9B8975] sm:flex-row sm:items-center sm:justify-between"
              >
                <p>© {new Date().getFullYear()} Kopilogi · Panel Administrasi Cabang 2</p>
                <div className="flex items-center gap-2">
                  <MenuIcon size={14} strokeWidth={1.7} />
                  <span>Traditional Heritage Interface</span>
                  <ExternalLink size={13} strokeWidth={1.7} />
                </div>
              </motion.footer>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}
