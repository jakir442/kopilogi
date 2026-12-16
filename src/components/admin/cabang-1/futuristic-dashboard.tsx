"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Armchair,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  CircleUserRound,
  Coffee,
  Command,
  Cpu,
  ExternalLink,
  Gauge,
  Layers3,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu as MenuIcon,
  MessageSquare,
  MonitorCog,
  Radio,
  ScanLine,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wifi,
  X,
} from "lucide-react";
import { motion, type Variants } from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";

import { MenuManagement, type MenuData } from "@/features/menu/components/admin/menu-management";
import type { BranchDocument } from "@/features/branches/types";
import { CustomerManagement } from "@/features/customers/components/admin/customer-management";
import { ContentManagement } from "@/features/content/components/admin/content-management";
import {
  BranchSettings,
  type BranchSettingsResult,
  type BranchSettingsValues,
  type WeeklyOpeningHours,
} from "./branch-settings";
import { TableManagement } from "@/components/admin/cabang-1/table-management";
import type { TableData } from "@/features/tables/types/table.types";

type FuturisticDashboardProps = {
  name: string;
  email: string;
  branch: BranchDocument | null;
  menus: MenuData[];
  tables: TableData[];
  branchSlug: string;
  onSignOut: () => Promise<void>;
  isSuperAdmin?: boolean;
  activeTab: "dashboard" | "menu" | "customers" | "content" | "settings" | "tables";
  onSaveSettings?: (values: BranchSettingsValues) => Promise<BranchSettingsResult>;
};

type PartnerLink = {
  name: string;
  url?: string;
};

type BranchExtras = {
  openingTime?: string;
  closingTime?: string;
  weeklyOpeningHours?: WeeklyOpeningHours;
  partnerships?: PartnerLink[];
};
type BranchView = BranchDocument & BranchExtras;

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Viora AI — platform pengelolaan chatbot Kopilogi.
 * Simpan logo di: /public/logo/viora-ai.png
 */
const VIORA_URL = "https://viora-ai-web.vercel.app/";
const VIORA_LOGO = "/logo/viora-ai.png";

function normalizeExternalUrl(raw?: string | null): string | null {
  const value = raw?.trim();
  if (!value) return null;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withProtocol);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

const WEEK_DAYS: {
  key: keyof WeeklyOpeningHours;
  label: string;
}[] = [
  { key: "monday", label: "Senin" },
  { key: "tuesday", label: "Selasa" },
  { key: "wednesday", label: "Rabu" },
  { key: "thursday", label: "Kamis" },
  { key: "friday", label: "Jumat" },
  { key: "saturday", label: "Sabtu" },
  { key: "sunday", label: "Minggu" },
];

const DAY_KEYS: (keyof WeeklyOpeningHours)[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

function formatScheduleTime(time: string) {
  return time.replace(":", ".");
}

function getOpeningStatus(schedule: WeeklyOpeningHours | undefined, now: Date) {
  if (!schedule) {
    return { isOpen: false, label: "Belum diatur" };
  }

  const todayIndex = now.getDay();
  const todayKey = DAY_KEYS[todayIndex];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const todaySchedule = schedule[todayKey];

  // Periksa apakah jam operasional kemarin masih berlangsung setelah tengah malam.
  const yesterdayIndex = (todayIndex + 6) % 7;
  const yesterdaySchedule = schedule[DAY_KEYS[yesterdayIndex]];

  if (yesterdaySchedule?.isOpen) {
    const [openHour, openMinute] = yesterdaySchedule.open.split(":").map(Number);
    const [closeHour, closeMinute] = yesterdaySchedule.close.split(":").map(Number);
    const openMinutes = openHour * 60 + openMinute;
    const closeMinutes = closeHour * 60 + closeMinute;

    if (closeMinutes <= openMinutes && currentMinutes < closeMinutes) {
      return {
        isOpen: true,
        label: `Buka · Tutup pukul ${formatScheduleTime(yesterdaySchedule.close)}`,
      };
    }
  }

  if (todaySchedule?.isOpen) {
    const [openHour, openMinute] = todaySchedule.open.split(":").map(Number);
    const [closeHour, closeMinute] = todaySchedule.close.split(":").map(Number);
    const openMinutes = openHour * 60 + openMinute;
    const closeMinutes = closeHour * 60 + closeMinute;
    const isOvernight = closeMinutes <= openMinutes;

    const isOpen = isOvernight
      ? currentMinutes >= openMinutes
      : currentMinutes >= openMinutes && currentMinutes < closeMinutes;

    if (isOpen) {
      return {
        isOpen: true,
        label: `Buka · Tutup pukul ${formatScheduleTime(todaySchedule.close)}`,
      };
    }
  }

  // Cari waktu buka berikutnya.
  for (let offset = 0; offset < 7; offset++) {
    const dayIndex = (todayIndex + offset) % 7;
    const dayKey = DAY_KEYS[dayIndex];
    const daySchedule = schedule[dayKey];

    if (!daySchedule?.isOpen) continue;

    const [hour, minute] = daySchedule.open.split(":").map(Number);
    const openingMinutes = hour * 60 + minute;

    if (offset === 0 && openingMinutes <= currentMinutes) continue;

    const dayLabel = WEEK_DAYS.find((day) => day.key === dayKey)?.label ?? "";

    return {
      isOpen: false,
      label:
        offset === 0
          ? `Tutup · Buka pukul ${formatScheduleTime(daySchedule.open)}`
          : `Tutup · Buka ${dayLabel}, pukul ${formatScheduleTime(daySchedule.open)}`,
    };
  }

  return { isOpen: false, label: "Tutup sementara" };
}

const pageVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.45, ease },
  },
};
const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease },
  },
};
const sideVariants: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease },
  },
};

function createNavItems(branchSlug: string) {
  return [
    {
      label: "Dasbor",
      icon: LayoutDashboard,
      href: `/admin/${branchSlug}`,
      tab: "dashboard" as const,
    },
    {
      label: "Kelola Menu",
      icon: Coffee,
      href: `/admin/${branchSlug}?tab=menu`,
      tab: "menu" as const,
    },
    {
      label: "Pelanggan",
      icon: Users,
      href: `/admin/${branchSlug}?tab=customers`,
      tab: "customers" as const,
    },
    {
      label: "Konten Website",
      icon: MonitorCog,
      href: `/admin/${branchSlug}?tab=content`,
      tab: "content" as const,
    },
    {
      label: "Pengaturan Meja",
      icon: Armchair,
      href: `/admin/${branchSlug}?tab=tables`,
      tab: "tables" as const,
    },
  ];
}

export function FuturisticDashboard({
  name,
  email,
  branch,
  menus,
  tables,
  branchSlug,
  onSignOut,
  isSuperAdmin = false,
  activeTab = "dashboard",
  onSaveSettings,
}: FuturisticDashboardProps) {
  const router = useRouter();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [showAllSchedule, setShowAllSchedule] = useState(false);

  const handleSaveSettings = async (
    values: BranchSettingsValues,
  ): Promise<BranchSettingsResult> => {
    if (!onSaveSettings) {
      return {
        success: false,
        message: "Fungsi penyimpanan pengaturan belum tersedia.",
      };
    }

    const result = await onSaveSettings(values);

    if (result.success) {
      router.refresh();
    }

    return result;
  };

  const navItems = createNavItems(branchSlug);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 30_000);

    return () => window.clearInterval(timer);
  }, []);

  const firstName = name.trim().split(/\s+/)[0] || "Admin";
  const branchName = branch?.name ?? branchSlug;
  const branchView = branch as BranchView | null;

  const mapsUrl = normalizeExternalUrl(branch?.googleMapsUrl);

  const openingStatus = getOpeningStatus(branchView?.weeklyOpeningHours, currentTime);

  const todayIndex = currentTime.getDay();
  const todayKey = DAY_KEYS[todayIndex];

  const DAY_LABELS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

  const todayLabel = DAY_LABELS[todayIndex];
  const todaySchedule = branchView?.weeklyOpeningHours?.[todayKey];

  const hoursLabel = !branchView
    ? "Data cabang belum tersedia"
    : !branchView.weeklyOpeningHours
      ? branchView.openingTime && branchView.closingTime
        ? `${formatScheduleTime(branchView.openingTime)} – ${formatScheduleTime(branchView.closingTime)}`
        : "Jadwal operasional belum diatur"
      : !todaySchedule
        ? "Jadwal operasional belum diatur"
        : !todaySchedule.isOpen
          ? `${todayLabel} · Tutup sepanjang hari`
          : `${todayLabel} · ${formatScheduleTime(todaySchedule.open)} – ${formatScheduleTime(todaySchedule.close)}`;

  const partnerLinks = (branchView?.partnerships ?? [])
    .filter((partner) => partner?.name?.trim())
    .map((partner) => ({
      name: partner.name.trim(),
      url: normalizeExternalUrl(partner.url),
    }));

  useEffect(() => {
    if (!mobileNavOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileNavOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileNavOpen]);

  const closeMobileNav = () => setMobileNavOpen(false);

  return (
    <motion.main
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="relative min-h-screen overflow-x-clip bg-[#101112] text-[#E7E9EA] selection:bg-white/15 selection:text-white"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.2]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(210,216,220,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(210,216,220,0.045) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "linear-gradient(to bottom, black 0%, rgba(0,0,0,0.5) 55%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-48 -top-40 h-[30rem] w-[30rem] rounded-full bg-white/[0.04] blur-[130px]"
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed -right-40 top-[20%] h-[28rem] w-[28rem] rounded-full bg-slate-300/[0.03] blur-[140px]"
        animate={{ x: [0, -18, 0], y: [0, 14, 0] }}
        transition={{
          duration: 13,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <div className="relative min-h-screen lg:pl-[264px] xl:pl-[278px]">
        {/* Desktop sidebar: fixed, scrollable internally */}
        <motion.aside
          variants={sideVariants}
          className="kopilogi-sidebar fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-y-auto overscroll-contain border-r border-white/[0.085] bg-[#151617]/95 backdrop-blur-2xl lg:flex xl:w-[278px]"
        >
          <Brand />
          <div className="px-4 pt-7">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8C9195]">
              Ruang Kerja
            </p>
            <nav aria-label="Navigasi utama" className="mt-3 space-y-1.5">
              {navItems.map((item, index) => (
                <SidebarLink
                  key={item.label}
                  {...item}
                  active={"tab" in item ? item.tab === activeTab : false}
                  index={String(index + 1).padStart(2, "0")}
                />
              ))}
            </nav>
          </div>
          <div className="mt-8 px-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8C9195]">
              Sistem
            </p>
            <div className="mt-3">
              <SidebarLink
                label="Pengaturan"
                icon={Settings2}
                href={`/admin/${branchSlug}?tab=settings`}
                active={activeTab === "settings"}
                index="06"
              />
            </div>
          </div>

          {/* Viora AI — tautan eksternal */}
          <div className="mt-8 px-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8C9195]">
              Asisten AI
            </p>
            <div className="mt-3">
              <VioraSidebarCard />
            </div>
          </div>

          <div className="mt-auto p-4 pt-8">
            <div className="relative overflow-hidden rounded-xl border border-[#AEB5B9]/15 bg-gradient-to-br from-[#303335]/80 to-[#191A1B]/80 p-4">
              <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full border border-white/[0.07]" />
              <div className="absolute -right-1 -top-3 h-16 w-16 rounded-full border border-white/[0.07]" />
              <div className="relative flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06]">
                  <ShieldCheck className="h-4 w-4 text-[#D7DCDF]" />
                </span>
                <span className="text-sm font-medium text-[#D4D9DC]">Akses Cabang</span>
              </div>
              <p className="relative mt-3 text-sm leading-6 text-[#9EA5A9]">
                Akses sistem dibatasi sesuai dengan hak akses cabang yang diberikan.
              </p>
              <div className="relative mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#D0D5D8]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#D5D9DC]" />
                Sesi terlindungi
              </div>
            </div>
          </div>
          {/* Logout desktop hanya berada di sidebar */}
          <ProfileFooter
            name={name}
            email={email}
            onSignOut={onSignOut}
            isSuperAdmin={isSuperAdmin}
          />
        </motion.aside>
        {/* Mobile navigation overlay */}
        {mobileNavOpen && (
          <>
            {/* Backdrop menutup menu saat diklik */}
            <button
              type="button"
              aria-label="Tutup navigasi"
              tabIndex={-1}
              onClick={closeMobileNav}
              className="fixed inset-x-0 bottom-0 top-[72px] z-40 cursor-default bg-black/65 backdrop-blur-[2px] lg:hidden"
            />
            {/* Panel mempunyai scroll sendiri */}
            <motion.div
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Navigasi admin cabang"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="kopilogi-mobile-nav fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto overscroll-contain border-t border-white/10 bg-[#151617] shadow-2xl lg:hidden"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <div className="mx-auto w-full max-w-xl p-4 sm:p-5">
                <div className="mb-5">
                  <Brand compact />
                </div>
                <p className="mb-3 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858D92]">
                  Navigasi
                </p>
                <nav aria-label="Navigasi mobile" className="space-y-1.5">
                  {navItems.map((item, index) => (
                    <SidebarLink
                      key={item.label}
                      {...item}
                      active={"tab" in item ? item.tab === activeTab : false}
                      index={String(index + 1).padStart(2, "0")}
                      onNavigate={closeMobileNav}
                    />
                  ))}
                  <SidebarLink
                    label="Pengaturan"
                    icon={Settings2}
                    href={`/admin/${branchSlug}?tab=settings`}
                    active={activeTab === "settings"}
                    index="06"
                    onNavigate={closeMobileNav}
                  />
                </nav>

                {/* Viora AI — mobile */}
                <p className="mb-3 mt-6 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858D92]">
                  Asisten AI
                </p>
                <VioraSidebarCard onNavigate={closeMobileNav} />

                <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#AAB2B6]/15 bg-gradient-to-br from-[#4B5256] to-[#252829]">
                      <CircleUserRound className="h-5 w-5 text-[#D5DADD]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#E1E4E6]">{name}</p>
                      <p className="mt-1 truncate text-xs text-[#A0A6AA]">{email}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    {isSuperAdmin ? (
                      <Link
                        href="/admin/super-admin"
                        onClick={closeMobileNav}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#C8D0D4]/15 bg-white/[0.035] px-3 py-3 text-sm font-medium text-[#D0D5D8] transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke Super Admin
                      </Link>
                    ) : (
                      <form action={onSignOut}>
                        <button
                          type="submit"
                          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-3 text-sm font-medium text-[#D0D5D8] transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                        >
                          <LogOut className="h-4 w-4" />
                          Keluar dari akun
                        </button>
                      </form>
                    )}
                  </div>
                </div>
                <p className="pb-4 pt-5 text-center text-[10px] uppercase tracking-[0.12em] text-[#70787D]">
                  Kopilogi · Cabang 01
                </p>
              </div>
            </motion.div>
          </>
        )}
        {/* Header — selalu tampil di semua halaman admin */}
        <header className="sticky top-0 z-50 flex min-h-[72px] items-center justify-between gap-3 border-b border-white/[0.08] bg-[#101112]/95 px-3 py-3 backdrop-blur-2xl sm:px-5 lg:px-7 xl:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((open) => !open)}
              aria-label={mobileNavOpen ? "Tutup navigasi" : "Buka navigasi"}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-navigation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-[#B8BEC2] transition hover:border-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[#8D9397] sm:text-xs sm:tracking-[0.12em]">
                <Command className="h-4 w-4 shrink-0 text-[#B5BBBE]" />
                <span className="truncate">Kopilogi / Sistem Manajemen</span>
              </div>

              <div className="mt-1 flex items-center gap-2 text-xs text-[#C8CDCF] sm:text-sm">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D5DADC] opacity-30" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D5DADC]" />
                </span>

                <span className="truncate">
                  {activeTab === "dashboard"
                    ? "Sistem antarmuka aktif"
                    : activeTab === "menu"
                      ? "Kelola Menu"
                      : activeTab === "customers"
                        ? "Kelola Pelanggan"
                        : activeTab === "content"
                          ? "Kelola Konten"
                          : activeTab === "settings"
                            ? "Pengaturan Cabang"
                            : activeTab === "tables"
                              ? "Kelola Meja"
                              : "Sistem antarmuka aktif"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Pintasan Viora AI */}
            <a
              href={VIORA_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka Viora AI di tab baru"
              className="group/viora hidden items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] py-1.5 pl-1.5 pr-3 text-xs font-medium text-emerald-100 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300/50 hover:bg-emerald-400/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60 md:flex"
            >
              <VioraLogo size={28} />
              <span>Viora AI</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-300/80 transition-transform group-hover/viora:-translate-y-0.5 group-hover/viora:translate-x-0.5" />
            </a>

            <div className="hidden items-center gap-2 rounded-lg border border-white/[0.09] bg-white/[0.025] px-3 py-2.5 text-xs text-[#A7ADB1] xl:flex">
              <Wifi className="h-4 w-4 text-[#D0D5D8]" />
              Koneksi aman
            </div>

            <div className="hidden h-8 w-px bg-white/10 sm:block" />

            <div className="hidden max-w-40 text-right sm:block">
              <p className="truncate text-sm font-medium text-[#E1E4E6]">{name}</p>
              <p className="mt-0.5 text-xs text-[#8D9397]">Admin Cabang</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A8B0B4]/20 bg-gradient-to-br from-[#5A6064]/50 to-[#252728] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <CircleUserRound className="h-5 w-5 text-[#D2D7D9]" />
            </div>
          </div>
        </header>

        {/* Konten halaman berubah sesuai tab yang dipilih */}
        {activeTab === "menu" ? (
          <MenuManagement
            initialMenus={menus}
            branchId={branch?._id ? String(branch._id) : undefined}
            theme="modern-futuristic"
          />
        ) : activeTab === "customers" ? (
          <CustomerManagement
            branchId={branch?._id ? String(branch._id) : undefined}
            branchSlug={branchSlug}
            branchName={branchName}
          />
        ) : activeTab === "content" ? (
          <ContentManagement
            branchId={branch?._id ? String(branch._id) : undefined}
            branchSlug={branchSlug}
            branchName={branchName}
            onToggleMobileNav={() => setMobileNavOpen((open) => !open)}
          />
        ) : activeTab === "settings" ? (
          <BranchSettings
            key={JSON.stringify({
              id: branch?._id ? String(branch._id) : null,
              phone: branch?.phone ?? "",
              googleMapsUrl: branch?.googleMapsUrl ?? "",
              weeklyOpeningHours: branchView?.weeklyOpeningHours ?? null,
              openingTime: branchView?.openingTime ?? "",
              closingTime: branchView?.closingTime ?? "",
              partnerships: branchView?.partnerships ?? [],
            })}
            initialData={{
              name: branch?.name ?? "",
              address: branch?.address ?? "",
              phone: branch?.phone ?? "",
              googleMapsUrl: branch?.googleMapsUrl ?? "",
              weeklyOpeningHours: branchView?.weeklyOpeningHours,
              openingTime: branchView?.openingTime,
              closingTime: branchView?.closingTime,
              partnerships: (branchView?.partnerships ?? []).map((partner) => ({
                name: partner.name ?? "",
                url: partner.url ?? "",
              })),
            }}
            onSave={handleSaveSettings}
            onToggleMobileNav={() => setMobileNavOpen((open) => !open)}
            mobileNavOpen={mobileNavOpen}
          />
        ) : activeTab === "tables" ? (
          <TableManagement branchSlug={branchSlug} branchName={branchName} initialTables={tables} />
        ) : (
          <>
            {/* Dashboard body */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="mx-auto w-full max-w-[1680px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9 xl:px-10 2xl:px-12"
            >
              {/* Intro */}
              <motion.div
                variants={itemVariants}
                className="mb-7 flex flex-col gap-5 xl:mb-8 xl:flex-row xl:items-end xl:justify-between"
              >
                <div className="min-w-0">
                  <div className="mb-3 flex items-center gap-2.5">
                    <span className="h-px w-7 bg-[#C8CDD0]" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B5BBBE] sm:text-xs">
                      Cabang 01 / Pusat Kendali
                    </p>
                  </div>
                  <h1 className="text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#F0F2F3] sm:text-4xl lg:text-5xl 2xl:text-6xl">
                    Selamat datang,{" "}
                    <span className="bg-gradient-to-r from-[#F3F4F5] via-[#C7CDD0] to-[#858D92] bg-clip-text text-transparent">
                      {firstName}.
                    </span>
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A5AAAE] sm:text-base sm:leading-7">
                    Kelola menu, informasi cabang, dan kebutuhan operasional digital Kopilogi
                    melalui satu ruang kerja.
                  </p>
                </div>
                <div className="flex w-full items-center gap-3 rounded-xl border border-white/[0.09] bg-white/[0.025] px-4 py-3 xl:w-auto xl:min-w-[230px]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[#D8DCDE]">
                    <Activity className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#8D9397] sm:text-xs">
                      Status ruang kerja
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#D4D8DA]">Siap digunakan</p>
                  </div>
                  <Check className="ml-auto h-4 w-4 shrink-0 text-[#D8DDDF]" />
                </div>
              </motion.div>
              {/* Hero */}
              <motion.section
                variants={itemVariants}
                className="group relative isolate overflow-hidden rounded-2xl border border-[#858D92]/25 bg-[#1A1C1E] shadow-[0_24px_80px_rgba(0,0,0,0.22)]"
              >
                <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#3A3E41] via-[#202325] to-[#131516]" />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 opacity-50"
                  style={{
                    backgroundImage:
                      "linear-gradient(115deg, transparent 0%, rgba(235,239,241,0.065) 38%, transparent 64%), linear-gradient(rgba(210,217,220,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(210,217,220,0.04) 1px, transparent 1px)",
                    backgroundSize: "auto, 32px 32px, 32px 32px",
                  }}
                />
                <div className="absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full border border-white/[0.08] sm:-right-8 sm:-top-36 sm:h-[30rem] sm:w-[30rem]" />
                <div className="absolute -right-8 -top-20 -z-10 h-64 w-64 rounded-full border border-white/[0.07] sm:right-12 sm:-top-28 sm:h-[25rem] sm:w-[25rem]" />
                <motion.div
                  aria-hidden="true"
                  className="absolute right-20 top-10 -z-10 hidden h-40 w-40 rounded-full border border-dashed border-[#C7CED2]/20 2xl:block"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 65,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
                <div className="grid xl:grid-cols-[1.15fr_0.85fr]">
                  <div className="relative z-10 flex flex-col justify-center p-5 sm:p-8 lg:p-10 xl:p-12 2xl:p-14">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.055] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#E0E4E6] sm:text-xs">
                        <span className="h-2 w-2 rounded-full bg-[#E0E4E7] shadow-[0_0_12px_rgba(220,225,228,0.55)]" />
                        Industrial Monokrom
                      </span>
                      <span className="rounded-full border border-white/10 px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-[#B6BDC1] sm:text-xs">
                        Cabang 01
                      </span>
                    </div>
                    <h2 className="mt-6 text-3xl font-medium leading-[1.08] tracking-[-0.045em] text-[#F1F3F4] sm:text-4xl lg:text-5xl 2xl:text-6xl">
                      Pusat kendali
                      <br className="hidden sm:block" /> cabang Kopilogi.
                    </h2>
                    <p className="mt-4 max-w-xl text-sm leading-6 text-[#B0B5B8] sm:text-base sm:leading-7 lg:text-lg">
                      Satu ruang kerja untuk memperbarui menu, melihat informasi cabang, dan
                      mengelola kebutuhan digital Cabang 01.
                    </p>
                    <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                      <Link
                        href="/admin/cabang-1?tab=menu"
                        className="group/button inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-gradient-to-b from-[#F0F2F3] to-[#AEB5B9] px-4 py-3 text-sm font-semibold text-[#17191A] shadow-[0_6px_24px_rgba(0,0,0,0.16)] transition duration-300 hover:-translate-y-0.5 hover:brightness-110 sm:px-5 sm:py-3.5"
                      >
                        Kelola Menu
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover/button:-translate-y-0.5 group-hover/button:translate-x-0.5" />
                      </Link>
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.13] bg-white/[0.035] px-4 py-3 text-sm font-medium text-[#D0D5D8] transition duration-300 hover:border-white/25 hover:bg-white/[0.07] sm:px-5 sm:py-3.5"
                        >
                          Lihat Lokasi
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : (
                        <div className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.09] bg-white/[0.02] px-4 py-3 text-sm text-[#A1A7AA] sm:px-5 sm:py-3.5">
                          <Building2 className="h-4 w-4" />
                          Ruang Kerja Cabang
                        </div>
                      )}
                      <a
                        href={VIORA_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/[0.08] px-4 py-3 text-sm font-medium text-emerald-100 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300/55 hover:bg-emerald-400/[0.16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60 sm:px-5 sm:py-3.5"
                      >
                        <Sparkles className="h-4 w-4 text-emerald-300" />
                        Buka Viora AI
                      </a>
                    </div>
                  </div>
                  {/* Instrument hanya ditampilkan di layar lebar */}
                  <div className="relative hidden min-h-[360px] items-center justify-center overflow-hidden border-l border-white/[0.07] xl:flex 2xl:min-h-[400px]">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.035] to-transparent" />
                    <motion.div
                      className="relative flex h-[230px] w-[230px] items-center justify-center rounded-full border border-[#BFC7CB]/20 2xl:h-[280px] 2xl:w-[280px]"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 48,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <div className="absolute inset-4 rounded-full border border-dashed border-white/15" />
                      <div className="absolute inset-9 rounded-full border border-[#D6DCE0]/15 2xl:inset-10" />
                      <div className="absolute inset-[4.5rem] rounded-full border border-white/15 shadow-[0_0_45px_rgba(220,225,228,0.05)] 2xl:inset-[5.2rem]" />
                      <div className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#F0F2F3] shadow-[0_0_14px_rgba(225,230,233,0.65)]" />
                      <div className="absolute bottom-5 right-8 h-2 w-2 rounded-full bg-[#D5DADD]/80" />
                      <div className="absolute left-8 top-14 h-2 w-2 rounded-full bg-[#D5DADD]/60" />
                    </motion.div>
                    <motion.div
                      className="absolute flex h-28 w-28 items-center justify-center rounded-2xl border border-[#D2D8DC]/20 bg-gradient-to-br from-[#666D72]/90 to-[#242729]/95 shadow-[0_20px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)] 2xl:h-32 2xl:w-32"
                      animate={{ y: [0, -7, 0], rotateY: [0, 7, 0] }}
                      transition={{
                        duration: 5.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <div className="absolute inset-2 rounded-xl border border-white/[0.08]" />
                      <div className="flex flex-col items-center gap-2.5">
                        <Cpu className="h-8 w-8 text-[#E0E5E8] 2xl:h-9 2xl:w-9" strokeWidth={1.2} />
                        <span className="text-[9px] font-medium uppercase tracking-[0.17em] text-[#D7DCDF]">
                          KLG / 01
                        </span>
                      </div>
                    </motion.div>
                    <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between border-t border-white/[0.09] pt-3">
                      <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#9BA2A7]">
                        <ScanLine className="h-4 w-4 text-[#D0D5D8]" />
                        Modul Antarmuka
                      </span>
                      <span className="font-mono text-[10px] text-[#A5ABB0]">01—A</span>
                    </div>
                  </div>
                </div>
              </motion.section>
              {/* Module heading */}
              <motion.div
                variants={itemVariants}
                className="mt-8 flex items-end justify-between gap-4"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[#949B9F] sm:text-xs">
                    Modul Ruang Kerja
                  </p>
                  <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-[#E6E9EA] sm:text-2xl lg:text-3xl">
                    Kelola Cabang Anda
                  </h2>
                </div>
                <span className="hidden items-center gap-2 text-xs text-[#8D9397] sm:flex">
                  <Layers3 className="h-4 w-4" />3 modul
                </span>
              </motion.div>
              {/* Module cards */}
              <motion.section
                variants={containerVariants}
                className="mt-4 grid gap-3.5 sm:grid-cols-2 2xl:grid-cols-3"
              >
                <motion.div variants={itemVariants} className="h-full">
                  <ModuleCard
                    index="01"
                    icon={Coffee}
                    title="Kelola Menu"
                    description="Atur nama menu, deskripsi, harga, dan gambar yang akan ditampilkan kepada pengunjung website."
                    href="/admin/cabang-1?tab=menu"
                    status="Siap digunakan"
                    active
                  />
                </motion.div>
                <motion.div variants={itemVariants} className="h-full">
                  <ModuleCard
                    index="02"
                    icon={Users}
                    title="Pelanggan"
                    description="Kelola komentar pelanggan, moderasi ulasan, dan pantau rating pada setiap menu Kopilogi."
                    href="/admin/cabang-1?tab=customers"
                    status="Siap digunakan"
                    active
                  />
                </motion.div>
                <motion.div variants={itemVariants} className="h-full">
                  <ModuleCard
                    index="03"
                    icon={MonitorCog}
                    title="Konten Website"
                    description="Kelola gallery, event, promosi, kolaborasi komunitas, berita, dan highlight media sosial website."
                    href="/admin/cabang-1?tab=content"
                    status="Siap digunakan"
                    active
                  />
                </motion.div>
              </motion.section>

              {/* Viora AI showcase */}
              <VioraShowcase />

              {/* Branch information and system status */}
              <motion.section
                variants={containerVariants}
                className="mt-6 grid gap-3.5 2xl:grid-cols-[1.1fr_0.9fr]"
              >
                <motion.div
                  variants={itemVariants}
                  className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-br from-[#25282A]/90 to-[#171819]/95 p-5 sm:p-6 lg:p-7"
                >
                  <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/[0.045]" />
                  <div className="pointer-events-none absolute -right-2 -top-2 h-24 w-24 rounded-full border border-white/[0.06]" />
                  <div className="relative flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-[#A0A6AA] sm:text-xs">
                        <Building2 className="h-4 w-4 text-[#C1C6C9]" />
                        Informasi Cabang
                      </div>
                      <h3 className="mt-3 text-lg font-semibold tracking-[-0.025em] text-[#E7EAEB] sm:text-xl lg:text-2xl">
                        {branchName}
                      </h3>
                      <p className="mt-2 max-w-xl break-words text-sm leading-6 text-[#A0A6AA] sm:text-base sm:leading-7">
                        {branch?.address ?? "Informasi alamat cabang belum tersedia."}
                      </p>
                    </div>
                    {mapsUrl ? (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Buka lokasi ${branchName} di Google Maps`}
                        title="Buka di Google Maps"
                        className="group/pin relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#AAB1B5]/15 bg-[#AAB1B5]/[0.06] transition duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:h-11 sm:w-11"
                      >
                        <MapPin className="h-5 w-5 text-[#C1C6C9] transition-colors group-hover/pin:text-white" />
                      </a>
                    ) : (
                      <div
                        title="URL Google Maps belum diatur"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#AAB1B5]/10 bg-[#AAB1B5]/[0.03] opacity-60 sm:h-11 sm:w-11"
                      >
                        <MapPin className="h-5 w-5 text-[#C1C6C9]" />
                      </div>
                    )}
                  </div>
                  <div className="relative mt-5 grid gap-4 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
                    <DetailItem label="Konsep Cabang" value="Modern Futuristik" />

                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#92999D] sm:text-xs">
                        Jam Operasional Hari Ini
                      </p>

                      <p
                        className={`mt-1.5 text-sm font-semibold leading-6 sm:text-base ${
                          branchView?.weeklyOpeningHours
                            ? openingStatus.isOpen
                              ? "text-emerald-400"
                              : "text-amber-400"
                            : "text-[#D3D8DB]"
                        }`}
                      >
                        {hoursLabel}
                      </p>

                      {branchView?.weeklyOpeningHours && (
                        <p className="mt-1 text-xs text-[#92999D]">{openingStatus.label}</p>
                      )}
                    </div>

                    <DetailItem label="Nomor Kontak" value={branch?.phone || "Belum tersedia"} />
                    <DetailItem label="ID Ruang Kerja" value="KLG / BR-01" />
                  </div>

                  {branchView?.weeklyOpeningHours && (
                    <div className="relative mt-5 border-t border-white/[0.08] pt-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#92999D] sm:text-xs">
                          Jadwal Mingguan
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowAllSchedule((value) => !value)}
                          className="text-xs font-medium text-[#D5DADD] transition hover:text-white"
                        >
                          {showAllSchedule ? "Tampilkan ringkas" : "Lihat semua"}
                        </button>
                      </div>

                      <div className="mt-3 space-y-2">
                        {(showAllSchedule
                          ? WEEK_DAYS
                          : WEEK_DAYS.filter((day) => day.key === DAY_KEYS[currentTime.getDay()])
                        ).map((day) => {
                          const daySchedule = branchView.weeklyOpeningHours![day.key];
                          const isToday = day.key === DAY_KEYS[currentTime.getDay()];

                          return (
                            <div
                              key={day.key}
                              className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-3 ${
                                isToday
                                  ? "border-white/20 bg-white/[0.07]"
                                  : "border-white/[0.06] bg-white/[0.02]"
                              }`}
                            >
                              <span
                                className={`text-sm ${
                                  isToday ? "font-semibold text-white" : "text-[#B0B6BA]"
                                }`}
                              >
                                {day.label} {isToday && "(Hari ini)"}
                              </span>
                              <span
                                className={`text-right text-xs ${
                                  daySchedule?.isOpen ? "text-[#C8CDCF]" : "text-amber-400"
                                }`}
                              >
                                {!daySchedule
                                  ? "Belum diatur"
                                  : daySchedule.isOpen
                                    ? `${formatScheduleTime(daySchedule.open)} – ${formatScheduleTime(daySchedule.close)}`
                                    : "Tutup sepanjang hari"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {partnerLinks.length > 0 && (
                    <div className="relative mt-5 border-t border-white/[0.08] pt-5">
                      <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#92999D] sm:text-xs">
                        Media Kerjasama
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {partnerLinks.map((partner) =>
                          partner.url ? (
                            <a
                              key={partner.name}
                              href={partner.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.035] px-3 py-2 text-sm font-medium text-[#D5DADD] transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                            >
                              {partner.name}
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <span
                              key={partner.name}
                              className="inline-flex items-center rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-sm text-[#A9AFB3]"
                            >
                              {partner.name}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="relative mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#D9DEE1] transition hover:text-white"
                    >
                      Buka lokasi di Google Maps
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </motion.div>
                <motion.div
                  variants={itemVariants}
                  className="rounded-2xl border border-white/[0.09] bg-[#17191A]/85 p-5 sm:p-6 lg:p-7"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.15em] text-[#A0A6AA] sm:text-xs">
                        Pemantauan Sistem
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold text-[#E6E9EA] sm:text-xl lg:text-2xl">
                        Status Lingkungan
                      </h3>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] sm:h-11 sm:w-11">
                      <Gauge className="h-5 w-5 text-[#D5DADC]" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    <SystemStatus
                      icon={ShieldCheck}
                      label="Otorisasi akun"
                      value="Terverifikasi"
                      color="silver"
                    />
                    <SystemStatus
                      icon={Radio}
                      label="Ruang kerja cabang"
                      value="Terhubung"
                      color="silver"
                    />
                    <SystemStatus
                      icon={Activity}
                      label="Antarmuka dasbor"
                      value="Aktif"
                      color="silver"
                    />
                  </div>
                  <div className="mt-4 rounded-xl border border-white/[0.07] bg-black/15 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#D5DADC]">Kontrol Akses</p>
                        <p className="mt-1.5 text-sm leading-6 text-[#A0A6AA]">
                          Akses data mengikuti hak akses cabang yang ditetapkan untuk akun Anda.
                        </p>
                      </div>
                      <ShieldCheck className="h-6 w-6 shrink-0 text-[#D3D9DC]" />
                    </div>
                  </div>
                </motion.div>
              </motion.section>
              {/* Footer */}
              <motion.footer
                variants={itemVariants}
                className="mt-7 flex flex-col justify-between gap-3 border-t border-white/[0.08] py-5 sm:flex-row sm:items-center"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#92999D] sm:text-sm">
                  <Coffee className="h-4 w-4 text-[#B0B6BA]" />
                  <span>Sistem Manajemen Kopilogi</span>
                  <span className="text-white/20">/</span>
                  <span>Cabang 01</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#899095] sm:text-xs">
                  <span className="font-mono">KLG—SYS</span>
                  <span className="h-1 w-1 rounded-full bg-[#778085]" />
                  <span>Industrial Monochrome</span>
                </div>
              </motion.footer>
            </motion.div>
          </>
        )}
      </div>
    </motion.main>
  );
}
type IconType = typeof LayoutDashboard;
type SidebarLinkProps = {
  icon: IconType;
  label: string;
  index: string;
  href?: string;
  active?: boolean;
  disabled?: boolean;
  onNavigate?: () => void;
};
function SidebarLink({
  icon: Icon,
  label,
  index,
  href,
  active = false,
  disabled = false,
  onNavigate,
}: SidebarLinkProps) {
  const className = [
    "group flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-3 transition-all duration-200",
    active
      ? "border-white/15 bg-gradient-to-r from-white/[0.09] to-transparent text-[#E6E8E9] shadow-[inset_2px_0_0_rgba(220,225,228,0.8)]"
      : disabled
        ? "cursor-not-allowed border-transparent text-[#687075]"
        : "border-transparent text-[#A0A6AA] hover:border-white/[0.07] hover:bg-white/[0.035] hover:text-[#DCE0E2]",
  ].join(" ");
  const contents = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        <span
          className={[
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
            active
              ? "bg-white/[0.08] text-[#E7EAEC]"
              : "bg-white/[0.025] text-[#A0A6AA] group-hover:text-[#D6DBDE]",
          ].join(" ")}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </span>
        <span className="truncate text-sm font-medium">{label}</span>
      </span>
      {disabled ? (
        <span className="shrink-0 rounded-md border border-white/[0.06] px-2 py-1 text-[9px] uppercase tracking-[0.08em] text-[#7F878C]">
          Segera
        </span>
      ) : active ? (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E1E5E7] shadow-[0_0_9px_rgba(225,230,233,0.45)]" />
      ) : (
        <span className="font-mono text-[10px] text-[#748087] transition-colors group-hover:text-[#AAB1B5]">
          {index}
        </span>
      )}
    </>
  );
  if (disabled) {
    return (
      <div aria-disabled="true" className={className}>
        {contents}
      </div>
    );
  }
  return (
    <Link
      href={href ?? "/admin"}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {contents}
    </Link>
  );
}
function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={[
        "flex items-center gap-3",
        compact
          ? "border-b border-white/[0.08] pb-4"
          : "h-[72px] shrink-0 border-b border-white/[0.08] px-6",
      ].join(" ")}
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#B8C0C4]/20 bg-gradient-to-br from-[#666D71] via-[#34383B] to-[#1D1F20] shadow-[inset_0_1px_0_rgba(255,255,255,0.17)]">
        <div className="pointer-events-none absolute inset-1 rounded-lg border border-white/[0.08]" />
        <Image
          src="/logo/kopilogi-no-bg.png"
          alt="Logo Kopilogi"
          fill
          sizes="40px"
          className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
          priority
        />
        <span className="absolute bottom-1 right-1 h-1 w-1 rounded-full bg-[#E4E7E9] shadow-[0_0_6px_rgba(225,230,233,0.6)]" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-[0.2em] text-[#E3E7E9]">KOPILOGI</p>
        <p className="mt-0.5 text-[9px] uppercase tracking-[0.15em] text-[#92999D]">
          Operasional Digital
        </p>
      </div>
    </div>
  );
}
function ProfileFooter({
  name,
  email,
  onSignOut,
  isSuperAdmin = false,
}: {
  name: string;
  email: string;
  onSignOut: () => Promise<void>;
  isSuperAdmin?: boolean;
}) {
  return (
    <div className="shrink-0 border-t border-white/[0.08] p-4">
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#AAB2B6]/15 bg-gradient-to-br from-[#4B5256] to-[#252829]">
            <CircleUserRound className="h-5 w-5 text-[#D5DADD]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#E0E4E6]">{name}</p>
            <p className="mt-1 truncate text-xs text-[#9AA1A5]">{email}</p>
          </div>
        </div>
        <div className="mt-3">
          {isSuperAdmin ? (
            <Link
              href="/admin/super-admin"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#C8D0D4]/15 bg-white/[0.035] px-3 py-2.5 text-xs font-medium text-[#D5DADD] transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Super Admin
            </Link>
          ) : (
            <form action={onSignOut}>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2.5 text-xs font-medium text-[#AEB5B9] transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                <LogOut className="h-4 w-4" />
                Keluar dari akun
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
type ModuleCardProps = {
  index: string;
  icon: IconType;
  title: string;
  description: string;
  href?: string;
  status: string;
  active?: boolean;
};
function ModuleCard({
  index,
  icon: Icon,
  title,
  description,
  href,
  status,
  active = false,
}: ModuleCardProps) {
  const card = (
    <div
      className={[
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border p-5 transition-all duration-300 sm:p-6",
        active
          ? "border-[#9EADB7]/20 bg-gradient-to-br from-[#2B2F32]/95 to-[#191B1C] hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_18px_45px_rgba(0,0,0,0.18)]"
          : "border-white/[0.075] bg-[#17191A]/70 hover:border-white/[0.13] hover:bg-[#1B1D1E]",
      ].join(" ")}
    >
      {active && (
        <div className="absolute right-0 top-0 h-28 w-28 translate-x-10 -translate-y-10 rounded-full border border-white/[0.07] transition-transform duration-500 group-hover:translate-x-7 group-hover:-translate-y-7" />
      )}
      <div className="relative flex items-start justify-between">
        <div
          className={[
            "flex h-11 w-11 items-center justify-center rounded-xl border sm:h-12 sm:w-12",
            active
              ? "border-[#AEB7BC]/20 bg-gradient-to-br from-[#596166]/60 to-[#2B3033] text-[#E0E5E8]"
              : "border-white/[0.07] bg-white/[0.025] text-[#9AA1A5]",
          ].join(" ")}
        >
          <Icon className="h-5 w-5" strokeWidth={1.6} />
        </div>
        <span className="font-mono text-[10px] text-[#849095] sm:text-xs">{index}</span>
      </div>
      <div className="relative mt-5 flex-1">
        <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#E2E6E8] sm:text-xl">
          {title}
        </h3>
        <p className="mt-2.5 text-sm leading-6 text-[#A0A6AA] sm:text-base sm:leading-7">
          {description}
        </p>
      </div>
      <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
        <span
          className={[
            "inline-flex min-w-0 items-center gap-2 text-xs font-medium sm:text-sm",
            active ? "text-[#D9DEE1]" : "text-[#92999D]",
          ].join(" ")}
        >
          <span
            className={[
              "h-2 w-2 shrink-0 rounded-full",
              active ? "bg-[#E0E4E6]" : "bg-[#778085]",
            ].join(" ")}
          />
          <span>{status}</span>
        </span>
        {active ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-[#C3C9CC] transition-all group-hover:border-white/15 group-hover:bg-white/[0.07] group-hover:text-white">
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        ) : (
          <span className="shrink-0 text-[9px] uppercase tracking-[0.1em] text-[#849095] sm:text-[10px]">
            Direncanakan
          </span>
        )}
      </div>
    </div>
  );
  if (active && href) {
    return (
      <Link
        href={href}
        className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
      >
        {card}
      </Link>
    );
  }
  return card;
}
function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#92999D] sm:text-xs">
        {label}
      </p>
      <p
        className="mt-1.5 break-words text-sm font-medium leading-6 text-[#D3D8DB] sm:text-base"
        title={value}
      >
        {value}
      </p>
    </div>
  );
}
function SystemStatus({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: IconType;
  label: string;
  value: string;
  color: "silver";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.018] px-3 py-3 sm:px-4 sm:py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#D1D6D9] sm:h-9 sm:w-9">
          <Icon className="h-4 w-4" />
        </div>
        <span className="truncate text-sm leading-5 text-[#C0C6C9] sm:text-base">{label}</span>
      </div>
      <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#D8DDE0] sm:text-sm">
        <span className="h-2 w-2 rounded-full bg-[#DDE2E4]" />
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Viora AI                                                           */
/* ------------------------------------------------------------------ */

/** Logo Viora AI dalam kotak gelap dengan cincin hijau tipis. */
function VioraLogo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-300/25 bg-gradient-to-br from-[#1E2D23] to-[#121614] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
      style={{ width: size, height: size }}
    >
      <Image
        src={VIORA_LOGO}
        alt="Logo Viora AI"
        fill
        sizes={`${size}px`}
        className="object-contain p-[12%]"
      />
    </span>
  );
}

/** Kartu ringkas Viora AI untuk sidebar desktop dan menu mobile. */
function VioraSidebarCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <a
      href={VIORA_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNavigate}
      className="group relative block overflow-hidden rounded-xl border border-emerald-400/20 bg-gradient-to-br from-[#16261C] via-[#161A18] to-[#131516] p-3.5 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300/45 hover:shadow-[0_14px_40px_rgba(16,185,129,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-emerald-400/20 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -top-7 h-20 w-20 rounded-full border border-emerald-300/15"
      />
      <div className="relative flex items-center gap-3">
        <VioraLogo size={44} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-[#EAF5EE]">
            Viora AI
            <span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-medium leading-none text-emerald-200">
              Chatbot
            </span>
          </p>
          <p className="mt-1 text-xs leading-5 text-[#9FB2A7]">
            Kelola chatbot dan basis pengetahuan Kopilogi.
          </p>
        </div>
      </div>
      <div className="relative mt-3 flex items-center justify-between border-t border-emerald-300/10 pt-3 text-xs font-medium text-emerald-200">
        <span>Buka Viora AI</span>
        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
    description: "Tentukan gaya bahasa dan batasan topik sesuai karakter Kopilogi.",
  },
] as const;

/** Banner utama Viora AI di halaman dasbor. */
function VioraShowcase() {
  return (
    <motion.section
      variants={itemVariants}
      aria-labelledby="viora-heading"
      className="group relative isolate mt-6 overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#121614] shadow-[0_24px_80px_rgba(0,0,0,0.25)]"
    >
      {/* Latar */}
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#17301F] via-[#141A17] to-[#101112]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(rgba(110,231,160,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(110,231,160,0.05) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
          maskImage: "linear-gradient(115deg, black 0%, rgba(0,0,0,0.35) 55%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-500/15 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 right-0 -z-10 h-80 w-80 rounded-full bg-lime-400/10 blur-[110px]"
      />

      <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
        {/* Kiri: penjelasan dan tautan */}
        <div className="relative z-10 p-5 sm:p-8 lg:p-10">
          <div className="flex items-center gap-3">
            <VioraLogo size={52} />
            <div>
              <p className="text-xs font-medium text-emerald-300">Asisten AI Kopilogi</p>
              <h2
                id="viora-heading"
                className="text-2xl font-semibold tracking-[-0.03em] text-[#EEF7F1] sm:text-3xl"
              >
                Viora AI
              </h2>
            </div>
          </div>

          <p className="mt-5 max-w-xl text-sm leading-6 text-[#A9B9AF] sm:text-base sm:leading-7">
            Platform untuk mengelola chatbot Kopilogi. Atur cara chatbot menjawab pelanggan dan jaga
            informasinya tetap akurat, semuanya dari satu tempat.
          </p>

          <ul className="mt-6 space-y-3">
            {VIORA_FEATURES.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-300/20 bg-emerald-400/[0.08] text-emerald-300">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#E4EEE8]">{title}</p>
                  <p className="mt-0.5 text-sm leading-5 text-[#8FA196]">{description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={VIORA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200/30 bg-gradient-to-b from-[#7EE2A0] to-[#3E9B56] px-5 py-3 text-sm font-semibold text-[#0C1A11] shadow-[0_8px_30px_rgba(62,155,86,0.28)] transition duration-300 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200/70 sm:py-3.5"
            >
              <Sparkles className="h-4 w-4" />
              Buka Viora AI
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
            </a>
            <span className="inline-flex items-center gap-2 text-xs text-[#82958A]">
              <ExternalLink className="h-3.5 w-3.5" />
              Terbuka di tab baru
            </span>
          </div>
        </div>

        {/* Kanan: contoh percakapan chatbot */}
        <div className="relative hidden items-center justify-center overflow-hidden border-l border-emerald-300/10 p-8 lg:flex">
          <motion.div
            aria-hidden="true"
            className="absolute h-[300px] w-[300px] rounded-full border border-dashed border-emerald-300/15"
            animate={{ rotate: 360 }}
            transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
          />
          <div
            aria-hidden="true"
            className="absolute h-[220px] w-[220px] rounded-full border border-emerald-300/10"
          />

          <div className="relative w-full max-w-[340px] rounded-2xl border border-emerald-300/15 bg-[#0F1311]/85 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.4)] backdrop-blur-xl">
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3">
              <VioraLogo size={32} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#E4EEE8]">Viora AI</p>
                <p className="flex items-center gap-1.5 text-[11px] text-emerald-300/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Siap menjawab
                </p>
              </div>
              <span className="text-[10px] text-[#6F8077]">Contoh percakapan</span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-white/[0.09] px-3.5 py-2.5 text-sm text-[#E4E8E6]">
                Hari ini buka sampai jam berapa?
              </div>
              <div className="w-fit max-w-[88%] rounded-2xl rounded-bl-md border border-emerald-300/15 bg-emerald-400/[0.08] px-3.5 py-2.5 text-sm leading-5 text-[#DDEEE3]">
                Kopilogi buka sampai pukul 22.00 malam ini. Mau saya bantu pilihkan menu?
              </div>
              <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/[0.06] bg-white/[0.03] px-3.5 py-3">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="h-1.5 w-1.5 rounded-full bg-emerald-300/80"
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
