"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CreateAdminDialog } from "./create-admin-dialog";
import { EditAdminDialog } from "./edit-admin-dialog";
import { DeleteAdminDialog } from "./delete-admin-dialog";
import { ScrollbarTheme } from "@/components/layout/scrollbar-theme";

type Concept = "modern-futuristic" | "traditional-heritage" | "contemporary-cozy";

type AdminBranch = {
  id: string;
  name: string;
  slug: string;
  concept: Concept;
  isActive: boolean;
};

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "admin";
  image?: string;
  branch: AdminBranch | null;
  createdAt: Date;
  updatedAt: Date;
};

type DashboardBranch = {
  id: string;
  name: string;
  slug: string;
  concept: Concept;
  address: string;
  phone?: string;
  googleMapsUrl?: string;
  openingHours?: string;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type SuperAdminDashboardProps = {
  name: string;
  email: string;
  branches: DashboardBranch[];
  admins: AdminUser[];
  onSignOut: () => Promise<void>;
};

const CONCEPT_LABELS: Record<Concept, string> = {
  "modern-futuristic": "Modern Futuristic",
  "traditional-heritage": "Traditional Heritage",
  "contemporary-cozy": "Contemporary Cozy",
};

/**
 * Warna dasar berdasarkan konsep cabang.
 *
 * Modern Futuristic:
 * Silver, platinum, dan graphite.
 *
 * Traditional Heritage:
 * Cokelat klasik dan warna kayu.
 *
 * Contemporary Cozy:
 * Hijau sage dan emerald.
 *
 * Cabang 3 menggunakan warna khusus di BRANCH_META,
 * sehingga tampilannya tetap abu-abu.
 */
const CONCEPT_GRADIENTS: Record<Concept, string> = {
  "modern-futuristic": "from-[#525860] via-[#9299a2] to-[#d0d4d9]",
  "traditional-heritage": "from-[#6e4b34] via-[#9a7352] to-[#d2b48b]",
  "contemporary-cozy": "from-[#173d2b] via-[#32784e] to-[#8bc49a]",
};

type BranchMeta = {
  label: string;
  description: string;
  fallbackConcept: string;
  gradient?: string;
};

const BRANCH_META: Record<string, BranchMeta> = {
  "cabang-1": {
    label: "Cabang 1",
    description: "Industrial, modern, dan futuristik.",
    fallbackConcept: "Modern Futuristic",
    gradient: "from-[#525860] via-[#9299a2] to-[#d0d4d9]",
  },
  "cabang-2": {
    label: "Cabang 2",
    description: "Hangat, klasik, dan penuh karakter.",
    fallbackConcept: "Traditional Heritage",
    gradient: "from-[#6e4b34] via-[#9a7352] to-[#d2b48b]",
  },
  "cabang-3": {
    label: "Cabang 3",
    description: "Kopilogi Hallway, sementara tidak aktif.",
    fallbackConcept: "Contemporary Cozy",
    gradient: "from-[#183153] via-[#285b8e] to-[#83b9e8]",
  },
  "cabang-4": {
    label: "Cabang 4",
    description: "Minimalis, clean, dan nyaman.",
    fallbackConcept: "Contemporary Cozy",
    gradient: "from-[#173d2b] via-[#32784e] to-[#8bc49a]",
  },
};

const NAV_ITEMS: {
  id: string;
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  {
    id: "overview",
    href: "#overview",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "branches",
    href: "#branches",
    label: "Cabang",
    icon: Building2,
  },
  {
    id: "administrators",
    href: "#administrators",
    label: "Administrator",
    icon: Users,
  },
];

const ADMINS_PER_PAGE = 5;

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a7956]";

export function SuperAdminDashboard({
  name,
  email,
  branches,
  admins,
  onSignOut,
}: SuperAdminDashboardProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeSection, setActiveSection] = useState("overview");

  const activeBranches = branches.filter((branch) => branch.isActive).length;

  const inactiveBranches = branches.length - activeBranches;

  const unassignedAdmins = admins.filter((admin) => !admin.branch).length;

  const activePercent = branches.length ? Math.round((activeBranches / branches.length) * 100) : 0;

  /* Penanda menu aktif mengikuti posisi scroll. */
  useEffect(() => {
    const topOf = (id: string) => {
      const element = document.getElementById(id);

      return element ? element.getBoundingClientRect().top + window.scrollY : null;
    };

    const updateActiveSection = () => {
      const marker = window.scrollY + 180;
      const branchesTop = topOf("branches");
      const administratorsTop = topOf("administrators");

      if (administratorsTop !== null && marker >= administratorsTop) {
        setActiveSection("administrators");
      } else if (branchesTop !== null && marker >= branchesTop) {
        setActiveSection("branches");
      } else {
        setActiveSection("overview");
      }
    };

    updateActiveSection();

    window.addEventListener("scroll", updateActiveSection, {
      passive: true,
    });

    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  /* Menu mobile: kunci scroll, tutup dengan Escape,
     dan tutup saat layar melebar. */
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileOpen]);

  const filteredAdmins = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return admins.filter((admin) => {
      const matchesSearch =
        !query ||
        admin.name.toLowerCase().includes(query) ||
        admin.email.toLowerCase().includes(query);

      const matchesBranch = selectedBranch === "all" || admin.branch?.id === selectedBranch;

      return matchesSearch && matchesBranch;
    });
  }, [admins, searchQuery, selectedBranch]);

  const totalAdminPages = Math.max(1, Math.ceil(filteredAdmins.length / ADMINS_PER_PAGE));

  const safeAdminPage = Math.min(currentPage, totalAdminPages);

  const adminStartIndex = (safeAdminPage - 1) * ADMINS_PER_PAGE;

  const paginatedAdmins = useMemo(
    () => filteredAdmins.slice(adminStartIndex, adminStartIndex + ADMINS_PER_PAGE),
    [filteredAdmins, adminStartIndex],
  );

  const firstAdminItem = filteredAdmins.length === 0 ? 0 : adminStartIndex + 1;

  const lastAdminItem = Math.min(adminStartIndex + ADMINS_PER_PAGE, filteredAdmins.length);

  const isFiltering = searchQuery.trim() !== "" || selectedBranch !== "all";

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    setCurrentPage(1);
  }

  function handleBranchChange(value: string) {
    setSelectedBranch(value);
    setCurrentPage(1);
  }

  function resetFilters() {
    setSearchQuery("");
    setSelectedBranch("all");
    setCurrentPage(1);
  }

  function goToAdminPage(page: number) {
    if (page < 1 || page > totalAdminPages) return;

    setCurrentPage(page);

    document.getElementById("administrators")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  /* Cabang bawaan ditampilkan lebih dahulu,
     lalu diikuti cabang tambahan dari database. */
  const branchEntries = useMemo(() => {
    const known = Object.keys(BRANCH_META).map((slug) => ({
      slug,
      branch: branches.find((item) => item.slug === slug) ?? null,
    }));

    const extras = branches
      .filter((item) => !(item.slug in BRANCH_META))
      .map((item) => ({
        slug: item.slug,
        branch: item,
      }));

    return [...known, ...extras];
  }, [branches]);

  const alerts = [
    unassignedAdmins > 0 && {
      key: "unassigned",
      text: `${unassignedAdmins} administrator belum ditugaskan ke cabang.`,
    },
    inactiveBranches > 0 && {
      key: "inactive",
      text: `${inactiveBranches} cabang sedang tidak aktif.`,
    },
  ].filter(Boolean) as {
    key: string;
    text: string;
  }[];

  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      await onSignOut();
    } finally {
      setIsSigningOut(false);
    }
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  const sidebarProps = {
    activeSection,
    name,
    email,
    isSigningOut,
    onSignOut: handleSignOut,
  };

  return (
    <>
      <ScrollbarTheme theme="super-admin-theme" />

      <div className="min-h-screen bg-[#f6f5f2] text-[#22221f] antialiased">
        {/* SIDEBAR DESKTOP */}
        <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col bg-[#1b1916] text-white lg:flex">
          <SidebarContent {...sidebarProps} onNavigate={() => undefined} />
        </aside>

        {/* HEADER MOBILE */}
        <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-black/[0.06] bg-[#f6f5f2]/90 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <div className="relative size-9 shrink-0">
              <Image
                src="/logo/kopilogi-no-bg.png"
                alt="Logo Kopilogi"
                fill
                sizes="36px"
                className="object-contain"
                priority
              />
            </div>

            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#1b1916]">KOPILOGI</p>

              <p className="text-[9px] font-medium tracking-[0.14em] text-black/40 uppercase">
                Control Center
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className={`flex size-10 items-center justify-center rounded-xl border border-black/[0.08] bg-white shadow-sm transition active:scale-95 ${FOCUS_RING}`}
            aria-label="Buka menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            <Menu className="size-5" />
          </button>
        </header>

        {/* DRAWER MOBILE */}
        <div
          id="mobile-navigation"
          aria-hidden={!mobileOpen}
          className={`fixed inset-0 z-[60] transition-[visibility] duration-300 lg:hidden ${
            mobileOpen ? "visible" : "pointer-events-none invisible"
          }`}
        >
          <button
            type="button"
            aria-label="Tutup navigasi"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={closeMobileMenu}
            className={`absolute inset-0 bg-[#1b1916]/40 backdrop-blur-sm transition-opacity duration-300 ${
              mobileOpen ? "opacity-100" : "opacity-0"
            }`}
          />

          <div
            className={`absolute inset-y-0 left-0 flex w-[84%] max-w-xs flex-col bg-[#1b1916] text-white shadow-2xl transition-transform duration-300 ease-out ${
              mobileOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <SidebarContent
              {...sidebarProps}
              onNavigate={closeMobileMenu}
              onClose={closeMobileMenu}
            />
          </div>
        </div>

        {/* KONTEN UTAMA */}
        <main className="min-w-0 lg:pl-64">
          <div className="mx-auto max-w-[1500px] px-4 pt-20 pb-12 sm:px-6 lg:px-10 lg:pt-10">
            {/* HEADER HALAMAN */}
            <header
              id="overview"
              className="mb-8 flex scroll-mt-24 flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9a7956] uppercase">
                  Super Admin
                </p>

                <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-4xl lg:text-[2.6rem]">
                  Selamat datang, {getFirstName(name)}.
                </h1>

                <p className="mt-2.5 max-w-xl text-sm leading-6 text-neutral-500 sm:text-[15px]">
                  Pantau dan kelola seluruh ekosistem digital Kopilogi dari satu tempat.
                </p>
              </div>

              <div className="flex w-fit shrink-0 items-center gap-2.5 rounded-full border border-black/[0.06] bg-white py-2 pr-4 pl-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
                </span>

                <span className="text-xs font-medium text-neutral-600">System operational</span>
              </div>
            </header>

            {/* PERLU PERHATIAN */}
            {alerts.length > 0 && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-gradient-to-r from-amber-50 to-[#fbf6ea] px-4 py-3.5 sm:items-center sm:px-5"
              >
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 sm:mt-0">
                  <TriangleAlert className="size-4" />
                </span>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-amber-900">Perlu perhatian</p>

                  <ul className="mt-0.5 flex flex-col gap-x-4 text-xs leading-5 text-amber-800/80 sm:flex-row sm:flex-wrap">
                    {alerts.map((alert) => (
                      <li key={alert.key}>{alert.text}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* STATISTIK */}
            <section
              aria-label="Statistik sistem"
              className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 sm:gap-4 xl:grid-cols-4"
            >
              <StatCard
                icon={Building2}
                label="Total Cabang"
                value={branches.length}
                description="Cabang terdaftar"
                footer={
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {branches.map((branch) => (
                      <span
                        key={branch.id}
                        className={`h-1.5 w-6 rounded-full ${
                          branch.isActive ? "bg-emerald-500" : "bg-neutral-300"
                        }`}
                      />
                    ))}
                  </div>
                }
              />

              <StatCard
                icon={Activity}
                label="Cabang Aktif"
                value={activeBranches}
                description={`${activePercent}% dari seluruh cabang`}
                footer={
                  <div
                    className="h-1.5 overflow-hidden rounded-full bg-neutral-100"
                    role="img"
                    aria-label={`${activePercent}% cabang aktif`}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9a7956] to-[#c9a46e]"
                      style={{ width: `${activePercent}%` }}
                    />
                  </div>
                }
              />

              <StatCard
                icon={Users}
                label="Administrator"
                value={admins.length}
                description="Admin cabang terdaftar"
                footer={
                  <p
                    className={`text-xs font-medium ${
                      unassignedAdmins > 0 ? "text-amber-700" : "text-emerald-700"
                    }`}
                  >
                    {unassignedAdmins > 0
                      ? `${unassignedAdmins} belum ditugaskan`
                      : "Semua sudah ditugaskan"}
                  </p>
                }
              />

              <StatCard
                icon={ShieldCheck}
                label="System Access"
                value="Full"
                description="Akses Super Admin"
                footer={
                  <p className="text-xs font-medium text-neutral-500">Mencakup seluruh cabang</p>
                }
              />
            </section>

            {/* CABANG */}
            <section id="branches" aria-labelledby="branches-title" className="mt-12 scroll-mt-24">
              <SectionHeading
                eyebrow="Branch Network"
                title="Cabang Kopilogi"
                titleId="branches-title"
                description="Pilih cabang untuk membuka dashboard dan memantau administratornya."
                aside={
                  <span className="rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-xs font-medium text-neutral-500">
                    {activeBranches} aktif dari {branches.length} lokasi
                  </span>
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {branchEntries.map(({ slug, branch }) => (
                  <BranchCard
                    key={slug}
                    slug={slug}
                    branch={branch}
                    branchAdmins={
                      branch ? admins.filter((admin) => admin.branch?.id === branch.id) : []
                    }
                  />
                ))}
              </div>
            </section>

            {/* ADMINISTRATOR */}
            <section
              id="administrators"
              aria-labelledby="administrators-title"
              className="mt-12 scroll-mt-24"
            >
              <SectionHeading
                eyebrow="Access Management"
                title="Administrator"
                titleId="administrators-title"
                description="Pantau akun administrator yang ditugaskan pada setiap cabang."
                aside={<CreateAdminDialog branches={branches} />}
              />

              <div className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-20px_rgba(60,45,25,0.18)]">
                <div className="flex flex-col gap-3 border-b border-black/[0.05] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f3f1ec]">
                      <Users className="size-4 text-[#806646]" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Administrator Cabang</p>
                      <p className="text-xs text-neutral-400">Data akun dari database Kopilogi.</p>
                    </div>
                  </div>

                  <span className="w-fit rounded-full bg-[#f3f1ec] px-3 py-1.5 text-xs font-medium text-[#806646]">
                    {admins.length} administrator
                  </span>
                </div>

                {admins.length === 0 ? (
                  <div className="px-5 py-14 text-center sm:px-6">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-neutral-50">
                      <Users className="size-5 text-neutral-400" />
                    </div>

                    <h3 className="mt-4 text-sm font-semibold">Belum ada administrator cabang</h3>

                    <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-neutral-400">
                      Belum ditemukan akun dengan role admin. Akun super_admin tidak termasuk dalam
                      daftar ini.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* PENCARIAN DAN FILTER */}
                    <div className="flex flex-col gap-3 border-b border-black/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="relative w-full sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />

                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(event) => handleSearchChange(event.target.value)}
                          placeholder="Cari nama atau email admin..."
                          aria-label="Cari administrator"
                          className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-10 pl-10 text-sm transition outline-none placeholder:text-neutral-400 focus:border-[#9a7956] focus:bg-white focus:ring-4 focus:ring-[#9a7956]/10"
                        />

                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => handleSearchChange("")}
                            aria-label="Hapus pencarian"
                            className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
                          >
                            <X className="size-4" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <SlidersHorizontal className="size-4 shrink-0 text-neutral-400" />

                        <select
                          value={selectedBranch}
                          onChange={(event) => handleBranchChange(event.target.value)}
                          aria-label="Filter berdasarkan cabang"
                          className="h-11 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-sm transition outline-none focus:border-[#9a7956] focus:bg-white focus:ring-4 focus:ring-[#9a7956]/10 sm:w-56 sm:flex-none"
                        >
                          <option value="all">Semua cabang</option>

                          {branches.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                              {branch.name}
                              {!branch.isActive ? " (tidak aktif)" : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
                      <p className="text-xs text-neutral-500">
                        Menampilkan{" "}
                        <span className="font-semibold text-neutral-800">
                          {firstAdminItem}–{lastAdminItem}
                        </span>{" "}
                        dari {filteredAdmins.length} administrator
                        {isFiltering && ` (difilter dari ${admins.length})`}
                      </p>

                      {isFiltering && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="text-xs font-semibold text-[#806646] underline underline-offset-4 hover:text-[#5f4a31]"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    {/* JUDUL KOLOM */}
                    <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_7rem] gap-6 border-y border-black/[0.05] bg-neutral-50/70 px-6 py-3 text-[10px] font-semibold tracking-[0.14em] text-neutral-400 uppercase md:grid">
                      <span>Administrator</span>
                      <span>Cabang</span>
                      <span>Bergabung</span>
                      <span className="text-right">Aksi</span>
                    </div>

                    <div className="divide-y divide-black/[0.05]">
                      {paginatedAdmins.map((admin) => (
                        <div
                          key={admin.id}
                          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-4 px-4 py-4 transition-colors hover:bg-neutral-50/70 sm:px-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_7rem] md:items-center md:gap-x-6 md:gap-y-0"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#9a7956] to-[#6e5237] text-sm font-semibold text-white ring-2 ring-white">
                              {admin.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={admin.image}
                                  alt={`Foto ${admin.name}`}
                                  className="size-full object-cover"
                                />
                              ) : (
                                getInitials(admin.name)
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#22221f]">
                                {admin.name}
                              </p>
                              <p className="truncate text-xs text-neutral-400">{admin.email}</p>
                            </div>
                          </div>

                          <div className="col-start-2 row-start-1 flex items-center justify-end gap-1 md:col-start-4 md:row-start-auto">
                            <EditAdminDialog admin={admin} branches={branches} />
                            <DeleteAdminDialog adminId={admin.id} adminName={admin.name} />
                          </div>

                          <div className="col-span-2 grid grid-cols-2 gap-4 md:contents">
                            <div className="min-w-0 md:col-start-2 md:row-start-1">
                              <p className="mb-1 text-[10px] font-semibold tracking-wider text-neutral-400 uppercase md:hidden">
                                Cabang
                              </p>

                              {admin.branch ? (
                                <>
                                  <p className="truncate text-sm font-medium text-[#22221f]">
                                    {admin.branch.name}
                                  </p>

                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs text-neutral-400">
                                      {CONCEPT_LABELS[admin.branch.concept]}
                                    </span>

                                    <span
                                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                        admin.branch.isActive
                                          ? "bg-emerald-50 text-emerald-700"
                                          : "bg-neutral-100 text-neutral-500"
                                      }`}
                                    >
                                      {admin.branch.isActive ? "Aktif" : "Tidak aktif"}
                                    </span>
                                  </div>
                                </>
                              ) : (
                                <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                                  Belum ditugaskan
                                </span>
                              )}
                            </div>

                            <div className="md:col-start-3 md:row-start-1">
                              <p className="mb-1 text-[10px] font-semibold tracking-wider text-neutral-400 uppercase md:hidden">
                                Bergabung
                              </p>

                              <p className="text-sm text-neutral-600">
                                {formatDate(admin.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}

                      {filteredAdmins.length === 0 && (
                        <div className="px-6 py-14 text-center">
                          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-neutral-100">
                            <Search className="size-5 text-neutral-400" />
                          </div>

                          <h3 className="mt-4 text-sm font-semibold text-neutral-900">
                            Administrator tidak ditemukan
                          </h3>

                          <p className="mt-1 text-sm text-neutral-500">
                            Coba gunakan kata kunci lain atau ubah filter cabang.
                          </p>

                          <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-4 text-sm font-semibold text-neutral-900 underline underline-offset-4"
                          >
                            Reset pencarian dan filter
                          </button>
                        </div>
                      )}
                    </div>

                    {filteredAdmins.length > 0 && totalAdminPages > 1 && (
                      <AdminPagination
                        currentPage={safeAdminPage}
                        totalPages={totalAdminPages}
                        onPageChange={goToAdminPage}
                      />
                    )}
                  </>
                )}
              </div>
            </section>

            {/* FOOTER */}
            <footer className="mt-14 border-t border-black/[0.06] pt-6">
              <div className="flex flex-col justify-between gap-2 text-xs text-neutral-400 sm:flex-row">
                <p>Kopilogi Control Center</p>
                <p>Super Admin · Secure Management Area</p>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}

/* =========================================================
   SIDEBAR
========================================================= */

type SidebarContentProps = {
  activeSection: string;
  name: string;
  email: string;
  isSigningOut: boolean;
  onSignOut: () => void;
  onNavigate: () => void;
  onClose?: () => void;
};

function SidebarContent({
  activeSection,
  name,
  email,
  isSigningOut,
  onSignOut,
  onNavigate,
  onClose,
}: SidebarContentProps) {
  return (
    <>
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
        <div className="flex items-center gap-3">
          <div className="relative size-10 shrink-0 rounded-xl bg-white shadow-lg shadow-black/20">
            <Image
              src="/logo/kopilogi-no-bg.png"
              alt="Logo Kopilogi"
              fill
              sizes="40px"
              className="object-contain p-1.5"
              priority
            />
          </div>

          <div>
            <p className="text-sm font-bold tracking-[0.2em]">KOPILOGI</p>
            <p className="mt-0.5 text-[10px] tracking-[0.16em] text-white/45 uppercase">
              Control Center
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className={`flex size-9 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white ${FOCUS_RING}`}
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-4 py-6" aria-label="Navigasi utama">
        <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-white/35 uppercase">
          Workspace
        </p>

        <div className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.id}
              href={item.href}
              icon={item.icon}
              label={item.label}
              active={activeSection === item.id}
              onClick={onNavigate}
            />
          ))}
        </div>

        <p className="mt-8 mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-white/35 uppercase">
          System
        </p>

        <div className="space-y-1">
          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/40">
            <ShieldCheck className="size-4 shrink-0" />
            Super Admin
          </div>

          <NavItem
            href="/admin/super-admin/settings"
            icon={Settings}
            label="Pengaturan FAQs"
            active={false}
            onClick={onNavigate}
          />
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/[0.07] p-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/[0.05] p-3 ring-1 ring-white/[0.06]">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c9a46e] to-[#8a6a43] text-white">
            <CircleUserRound className="size-5" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-[11px] text-white/40">{email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          disabled={isSigningOut}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
        >
          <LogOut className="size-4" />
          {isSigningOut ? "Keluar..." : "Keluar"}
        </button>
      </div>
    </>
  );
}

function NavItem({
  href,
  icon: Icon,
  label,
  active,
  onClick,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "location" : undefined}
      className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${FOCUS_RING} ${
        active
          ? "bg-white/[0.09] text-white"
          : "text-white/55 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute top-2.5 bottom-2.5 left-0 w-0.5 rounded-full bg-[#c9a46e]"
        />
      )}

      <Icon className="size-4 shrink-0" />
      {label}
    </Link>
  );
}

/* =========================================================
   KOMPONEN HALAMAN
========================================================= */

function SectionHeading({
  eyebrow,
  title,
  titleId,
  description,
  aside,
}: {
  eyebrow: string;
  title: string;
  titleId: string;
  description: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
          {eyebrow}
        </p>

        <h2 id={titleId} className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
          {title}
        </h2>

        <p className="mt-1 text-sm text-neutral-500">{description}</p>
      </div>

      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: string | number;
  description: string;
  footer?: ReactNode;
};

function StatCard({ icon: Icon, label, value, description, footer }: StatCardProps) {
  return (
    <div className="group flex flex-col rounded-3xl border border-black/[0.06] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_28px_-22px_rgba(60,45,25,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_1px_2px_rgba(0,0,0,0.03),0_18px_36px_-20px_rgba(60,45,25,0.28)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-neutral-400">{label}</p>

          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
            {value}
          </p>
        </div>

        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f7f3ea] to-[#efe8d9] ring-1 ring-black/[0.04] transition-transform duration-300 group-hover:scale-105">
          <Icon className="size-[18px] text-[#806646]" />
        </div>
      </div>

      <p className="mt-1 text-xs text-neutral-400">{description}</p>

      {footer && <div className="mt-4 border-t border-black/[0.05] pt-4">{footer}</div>}
    </div>
  );
}

/* =========================================================
   KARTU CABANG
========================================================= */

type BranchCardProps = {
  slug: string;
  branch: DashboardBranch | null;
  branchAdmins: AdminUser[];
};

function BranchCard({ slug, branch, branchAdmins }: BranchCardProps) {
  const meta = BRANCH_META[slug];
  const isActive = branch?.isActive ?? false;

  const label = meta?.label ?? branch?.name ?? slug;
  const description = meta?.description ?? "Cabang Kopilogi";

  const conceptLabel = branch
    ? CONCEPT_LABELS[branch.concept]
    : (meta?.fallbackConcept ?? "Cabang");

  /*
   * Prioritas warna:
   * 1. Warna khusus berdasarkan slug cabang.
   * 2. Warna berdasarkan konsep cabang.
   *
   * Dengan begitu Cabang 1 tetap silver dan Cabang 4
   * tetap hijau meskipun konfigurasi konsep database berubah.
   * Cabang 3 tetap abu-abu seperti sebelumnya.
   */
  const gradient = meta?.gradient ?? CONCEPT_GRADIENTS[branch?.concept ?? "contemporary-cozy"];

  function handleInactiveClick() {
    toast.error("Aktivasi Cabang Diperlukan", {
      description:
        "Cabang ini sedang tidak aktif. Silakan aktivasi cabang terlebih dahulu melalui developer.",
      duration: 5000,
    });
  }

  const shownAdmins = branchAdmins.slice(0, 3);
  const hiddenAdmins = branchAdmins.length - shownAdmins.length;

  const cardContent = (
    <>
      {/* BAGIAN ATAS KARTU */}
      <div
        className={`relative h-40 overflow-hidden bg-gradient-to-br ${gradient} ${
          isActive ? "" : "saturate-[0.6]"
        }`}
      >
        {branch?.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={branch.image}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-80 mix-blend-overlay transition-transform duration-700 group-hover:scale-105"
          />
        )}

        {/* Ornamen dekoratif */}
        <div className="absolute -top-12 -right-10 size-44 rounded-full bg-white/[0.08]" />
        <div className="absolute -bottom-20 -left-12 size-44 rounded-full bg-black/[0.07]" />

        {/* Overlay untuk menjaga keterbacaan teks */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent" />

        <div className="relative flex h-full flex-col justify-between p-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase backdrop-blur-md">
              {conceptLabel}
            </span>

            <span className="flex size-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
              {isActive ? (
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              ) : (
                <Lock className="size-3.5" />
              )}
            </span>
          </div>

          <div>
            <p className="text-2xl font-semibold tracking-tight">{label}</p>

            <p className="mt-1 line-clamp-1 text-xs text-white/80">{description}</p>
          </div>
        </div>
      </div>

      {/* BAGIAN INFORMASI KARTU */}
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#22221f]">{branch?.name ?? label}</p>

            <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-neutral-400">
              <MapPin className="mt-0.5 size-3.5 shrink-0" />

              <span className="line-clamp-2">
                {branch?.address ?? "Data cabang belum tersedia"}
              </span>
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
              isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}
          >
            {isActive ? "Aktif" : "Tidak aktif"}
          </span>
        </div>

        {/* ADMINISTRATOR CABANG */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/[0.05] pt-4">
          {branchAdmins.length > 0 ? (
            <div className="flex items-center gap-2.5">
              <div className="flex -space-x-2" aria-hidden="true">
                {shownAdmins.map((admin) => (
                  <span
                    key={admin.id}
                    className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#9a7956] to-[#6e5237] text-[10px] font-semibold text-white ring-2 ring-white"
                  >
                    {getInitials(admin.name)}
                  </span>
                ))}

                {hiddenAdmins > 0 && (
                  <span className="flex size-7 items-center justify-center rounded-full bg-neutral-100 text-[10px] font-semibold text-neutral-600 ring-2 ring-white">
                    +{hiddenAdmins}
                  </span>
                )}
              </div>

              <span className="text-xs text-neutral-500">{branchAdmins.length} administrator</span>
            </div>
          ) : (
            <span className="text-xs text-neutral-400">Belum ada administrator</span>
          )}

          <span
            className={`text-xs font-semibold ${isActive ? "text-[#806646]" : "text-neutral-400"}`}
          >
            {isActive ? "Buka dashboard" : "Terkunci"}
          </span>
        </div>
      </div>
    </>
  );

  const baseClass = `group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-black/[0.06] bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_28px_-22px_rgba(60,45,25,0.2)] transition-all duration-300 ${FOCUS_RING}`;

  if (!isActive) {
    return (
      <button
        type="button"
        onClick={handleInactiveClick}
        className={`${baseClass} cursor-not-allowed hover:border-red-200`}
        aria-label={`Aktivasi ${branch?.name ?? label} diperlukan`}
      >
        {cardContent}
      </button>
    );
  }

  return (
    <Link
      href={`/admin/${slug}`}
      className={`${baseClass} hover:-translate-y-1 hover:shadow-[0_1px_2px_rgba(0,0,0,0.03),0_20px_40px_-20px_rgba(60,45,25,0.3)]`}
    >
      {cardContent}
    </Link>
  );
}

/* =========================================================
   PAGINATION ADMINISTRATOR
========================================================= */

function AdminPagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const items = getPageItems(currentPage, totalPages);

  const arrowClass = `flex size-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition hover:border-[#9a7956] hover:text-[#806646] disabled:cursor-not-allowed disabled:border-neutral-100 disabled:bg-neutral-50 disabled:text-neutral-300 disabled:hover:text-neutral-300 ${FOCUS_RING}`;

  return (
    <nav
      aria-label="Navigasi halaman administrator"
      className="flex flex-col gap-3 border-t border-black/[0.05] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <p className="text-xs text-neutral-500">
        Halaman <span className="font-semibold text-neutral-800">{currentPage}</span> dari{" "}
        <span className="font-semibold text-neutral-800">{totalPages}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Halaman sebelumnya"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className={arrowClass}
        >
          <ChevronLeft className="size-4" />
        </button>

        <div className="hidden items-center gap-1.5 sm:flex">
          {items.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="flex size-9 items-center justify-center text-sm text-neutral-400"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-label={`Halaman ${item}`}
                aria-current={item === currentPage ? "page" : undefined}
                onClick={() => onPageChange(item)}
                className={`flex size-9 items-center justify-center rounded-xl border text-xs font-semibold tabular-nums transition ${FOCUS_RING} ${
                  item === currentPage
                    ? "border-[#806646] bg-gradient-to-br from-[#9a7956] to-[#6e5237] text-white shadow-sm"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-[#9a7956] hover:text-[#806646]"
                }`}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          aria-label="Halaman berikutnya"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className={arrowClass}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
}

/* =========================================================
   HELPER
========================================================= */

/** Nomor halaman dengan titik-titik bila jumlahnya banyak. */
function getPageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, total, current - 1, current, current + 1]);

  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      result.push("ellipsis");
    }

    result.push(page);
  });

  return result;
}

function getFirstName(name: string) {
  return name.trim().split(/\s+/)[0] || "Super Admin";
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "A"
  );
}

function formatDate(value: Date) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
