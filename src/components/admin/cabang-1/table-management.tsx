"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Armchair,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Coffee,
  Crown,
  Trees,
  Eye,
  EyeOff,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

import {
  createTable,
  deleteTable,
  updateTable,
  updateTableStatus,
} from "@/features/tables/actions/table.actions";

import type { TableArea, TableData, TableStatus } from "@/features/tables/types/table.types";

import { TABLE_AREA_LABELS } from "@/features/tables/types/table.types";

type TableManagementProps = {
  branchSlug: string;
  branchName: string;
  initialTables: TableData[];
};

type TableFormValues = {
  tableNumber: string;
  capacity: string;
  area: TableArea;
  description: string;
  amenities: string[];
  status: TableStatus;
  isActive: boolean;
};

/**
 * Fasilitas bawaan.
 * Admin tetap dapat menambahkan fasilitas custom.
 */
const AMENITIES = [
  "Stop kontak",
  "Wi-Fi",
  "Sofa",
  "Dekat jendela",
  "Dekat AC",
  "Area tenang",
  "Kursi tambahan",
  "Ramah laptop",
  "Pemandangan luar",
  "Akses mudah",
] as const;

const STATUS_OPTIONS: { value: TableStatus; label: string }[] = [
  { value: "available", label: "Tersedia" },
  { value: "occupied", label: "Terisi" },
  { value: "reserved", label: "Dipesan" },
  { value: "maintenance", label: "Pemeliharaan" },
];

const EMPTY_FORM: TableFormValues = {
  tableNumber: "",
  capacity: "2",
  area: "indoor",
  description: "",
  amenities: [],
  status: "available",
  isActive: true,
};

/* =========================================================
   THEME — CABANG 1 / KOPILOGI CIKURAY

   Obsidian Black : #1D1F20
   Graphite       : #34383B
   Steel Gray     : #666D71
   Metal Silver   : #B8C0C4
   Ice White      : #E7E9EA
========================================================= */

const theme = {
  page: "min-w-0 w-full text-[#E7E9EA]",

  panel: "border border-[#B8C0C4]/15 bg-[#34383B]/70",

  input:
    "w-full min-w-0 rounded-xl border border-[#B8C0C4]/20 bg-[#1D1F20] px-3.5 py-3 text-sm text-[#E7E9EA] outline-none transition placeholder:text-[#B8C0C4]/55 focus:border-[#B8C0C4]/70 focus:ring-2 focus:ring-[#B8C0C4]/10 disabled:cursor-not-allowed disabled:opacity-50",

  label: "mb-2 block text-sm font-medium text-[#E7E9EA]",

  button:
    "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#B8C0C4]/20 bg-[#B8C0C4] px-4 py-3 text-sm font-semibold text-[#1D1F20] transition hover:bg-[#E7E9EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C0C4]/50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto",

  buttonSecondary:
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#B8C0C4]/20 bg-[#1D1F20]/60 px-3 py-2.5 text-xs font-medium text-[#E7E9EA] transition hover:border-[#B8C0C4]/40 hover:bg-[#666D71]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C0C4]/40 disabled:cursor-not-allowed disabled:opacity-50",
};

/**
 * Mengambil nomor meja terkecil yang belum digunakan pada area tertentu.
 * Penomoran tiap area berdiri sendiri: Indoor 01, Outdoor 01, dan VIP 01.
 */
function getNextTableNumber(area: TableArea, tables: TableData[], excludeTableId?: string): string {
  const usedNumbers = new Set(
    tables
      .filter((table) => table.area === area && table._id !== excludeTableId)
      .map((table) => table.tableNumber.trim())
      .filter((number) => /^\d+$/.test(number))
      .map((number) => Number(number)),
  );

  let nextNumber = 1;
  while (usedNumbers.has(nextNumber)) {
    nextNumber += 1;
  }

  return String(nextNumber).padStart(2, "0");
}

function getAreaStyle(area: TableArea): { badge: string; marker: string } {
  switch (area) {
    case "indoor":
      return {
        badge: "border-slate-300/20 bg-slate-300/[0.08] text-slate-200",
        marker: "bg-slate-300",
      };
    case "outdoor":
      return {
        badge: "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300",
        marker: "bg-emerald-400",
      };
    case "vip":
      return {
        badge: "border-violet-400/25 bg-violet-400/[0.08] text-violet-300",
        marker: "bg-violet-400",
      };
  }
}

function getStatusLabel(status: TableStatus): string {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status;
}

function getStatusStyle(status: TableStatus): string {
  switch (status) {
    case "available":
      return "border-emerald-400/25 bg-emerald-400/10 text-emerald-300";
    case "occupied":
      return "border-amber-400/25 bg-amber-400/10 text-amber-300";
    case "reserved":
      return "border-sky-400/25 bg-sky-400/10 text-sky-300";
    case "maintenance":
      return "border-rose-400/25 bg-rose-400/10 text-rose-300";
  }
}

function formatDate(value: string | Date): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Silakan coba kembali.";
}

export function TableManagement({ branchSlug, branchName, initialTables }: TableManagementProps) {
  const router = useRouter();

  /*
   * DATA MEJA
   *
   * initialTables menjadi sumber data utama.
   * Tidak ada state lokal tables dan tidak perlu
   * menyinkronkan props menggunakan useEffect.
   */
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState<"all" | TableArea>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TableStatus>("all");
  const [publicationFilter, setPublicationFilter] = useState<"all" | "active" | "inactive">("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<TableData | null>(null);
  const [form, setForm] = useState<TableFormValues>(EMPTY_FORM);

  const [customAmenity, setCustomAmenity] = useState("");
  const [customAmenityError, setCustomAmenityError] = useState("");

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});

  const [isPending, startTransition] = useTransition();

  /*
   * Notifikasi otomatis hilang setelah 10 detik.
   * setState dijalankan di dalam callback timer,
   * bukan secara langsung di body useEffect.
   */
  useEffect(() => {
    if (!message) return;

    const timeout = setTimeout(() => {
      setMessage("");
    }, 10_000);

    return () => clearTimeout(timeout);
  }, [message]);

  useEffect(() => {
    if (!errorMessage) return;

    const timeout = setTimeout(() => {
      setErrorMessage("");
    }, 10_000);

    return () => clearTimeout(timeout);
  }, [errorMessage]);

  /*
   * Semua daftar dan statistik dihitung dari data server.
   */
  const filteredTables = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const areaOrder: Record<TableArea, number> = {
      indoor: 0,
      outdoor: 1,
      vip: 2,
    };
    const numericCollator = new Intl.Collator("id", {
      numeric: true,
      sensitivity: "base",
    });

    return initialTables
      .filter((table) => {
        const matchesSearch =
          !keyword ||
          table.tableNumber.toLowerCase().includes(keyword) ||
          table.description.toLowerCase().includes(keyword) ||
          table.amenities.some((amenity) => amenity.toLowerCase().includes(keyword));

        const matchesArea = areaFilter === "all" || table.area === areaFilter;
        const matchesStatus = statusFilter === "all" || table.status === statusFilter;
        const matchesPublication =
          publicationFilter === "all" ||
          (publicationFilter === "active" && table.isActive) ||
          (publicationFilter === "inactive" && !table.isActive);

        return matchesSearch && matchesArea && matchesStatus && matchesPublication;
      })
      .sort((a, b) => {
        const areaDifference = areaOrder[a.area] - areaOrder[b.area];
        if (areaDifference !== 0) return areaDifference;
        return numericCollator.compare(a.tableNumber, b.tableNumber);
      });
  }, [initialTables, search, areaFilter, statusFilter, publicationFilter]);

  const TABLES_PER_PAGE = 5;

  const totalPages = Math.max(1, Math.ceil(filteredTables.length / TABLES_PER_PAGE));

  // Halaman yang digunakan selalu berada dalam rentang yang valid.
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * TABLES_PER_PAGE;

  const paginatedTables = filteredTables.slice(startIndex, startIndex + TABLES_PER_PAGE);

  const stats = useMemo(
    () => ({
      total: initialTables.length,
      available: initialTables.filter((table) => table.status === "available").length,
      occupied: initialTables.filter((table) => table.status === "occupied").length,
      published: initialTables.filter((table) => table.isActive).length,
    }),
    [initialTables],
  );

  function openCreateModal() {
    setEditingTable(null);
    setForm({
      ...EMPTY_FORM,
      tableNumber: getNextTableNumber("indoor", initialTables),
      amenities: [],
    });
    setCustomAmenity("");
    setCustomAmenityError("");
    setFieldErrors({});
    setErrorMessage("");
    setMessage("");
    setIsModalOpen(true);
  }

  function openEditModal(table: TableData) {
    setEditingTable(table);

    setForm({
      tableNumber: table.tableNumber,
      capacity: String(table.capacity),
      area: table.area,
      description: table.description,
      amenities: [...table.amenities],
      status: table.status,
      isActive: table.isActive,
    });

    setCustomAmenity("");
    setCustomAmenityError("");
    setFieldErrors({});
    setErrorMessage("");
    setMessage("");
    setIsModalOpen(true);
  }

  function closeModal() {
    if (isPending) return;

    setIsModalOpen(false);
    setEditingTable(null);
    setCustomAmenity("");
    setCustomAmenityError("");
    setFieldErrors({});
    setErrorMessage("");
  }

  function toggleAmenity(amenity: string) {
    setForm((current) => {
      const exists = current.amenities.some((item) => item.toLowerCase() === amenity.toLowerCase());

      return {
        ...current,
        amenities: exists
          ? current.amenities.filter((item) => item.toLowerCase() !== amenity.toLowerCase())
          : [...current.amenities, amenity],
      };
    });
  }

  function addCustomAmenity() {
    const value = customAmenity.trim();

    if (!value) {
      setCustomAmenityError("Masukkan nama fasilitas terlebih dahulu.");
      return;
    }

    if (value.length > 100) {
      setCustomAmenityError("Nama fasilitas maksimal 100 karakter.");
      return;
    }

    const alreadyExists = form.amenities.some(
      (amenity) => amenity.trim().toLowerCase() === value.toLowerCase(),
    );

    if (alreadyExists) {
      setCustomAmenityError("Fasilitas tersebut sudah ditambahkan.");
      return;
    }

    setForm((current) => ({
      ...current,
      amenities: [...current.amenities, value],
    }));

    setCustomAmenity("");
    setCustomAmenityError("");
  }

  function removeAmenity(amenity: string) {
    setForm((current) => ({
      ...current,
      amenities: current.amenities.filter((item) => item !== amenity),
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setMessage("");
    setFieldErrors({});

    const payload = {
      branchSlug,
      tableNumber: form.tableNumber.trim(),
      // Mempertahankan kompatibilitas dengan server action/model lama.
      name: form.tableNumber.trim(),
      capacity: Number(form.capacity),
      area: form.area,
      description: form.description.trim(),
      amenities: form.amenities,
      status: form.status,
      isActive: form.isActive,
    };

    startTransition(async () => {
      try {
        const result = editingTable
          ? await updateTable(editingTable._id, payload)
          : await createTable(payload);

        if (!result.success) {
          setErrorMessage(result.message);
          setFieldErrors(result.errors ?? {});
          return;
        }

        setIsModalOpen(false);
        setEditingTable(null);
        setCustomAmenity("");
        setCustomAmenityError("");
        setFieldErrors({});
        setForm({ ...EMPTY_FORM, amenities: [] });

        setMessage(result.message);
        setErrorMessage("");

        /*
         * Meminta Next.js mengambil hasil render server terbaru.
         * Daftar meja akan diperbarui melalui initialTables.
         */
        router.refresh();
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
      }
    });
  }

  function handleStatusChange(table: TableData, status: TableStatus) {
    if (table.status === status) return;

    setErrorMessage("");
    setMessage("");

    startTransition(async () => {
      try {
        const result = await updateTableStatus({
          branchSlug,
          tableId: table._id,
          status,
        });

        if (!result.success) {
          setErrorMessage(result.message);
          return;
        }

        setMessage(result.message);
        router.refresh();
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
      }
    });
  }

  function handlePublicationToggle(table: TableData) {
    setErrorMessage("");
    setMessage("");

    startTransition(async () => {
      try {
        const nextIsActive = !table.isActive;

        const result = await updateTable(table._id, {
          branchSlug,
          tableNumber: table.tableNumber,
          name: table.tableNumber,
          capacity: table.capacity,
          area: table.area,
          description: table.description,
          amenities: table.amenities,
          status: table.status,
          isActive: nextIsActive,
        });

        if (!result.success) {
          setErrorMessage(result.message);
          return;
        }

        setMessage(
          nextIsActive
            ? "Meja berhasil ditampilkan di halaman publik."
            : "Meja berhasil disembunyikan dari halaman publik.",
        );

        router.refresh();
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
      }
    });
  }

  function handleDelete(table: TableData) {
    const confirmed = window.confirm(
      `Hapus meja ${table.tableNumber}?\n\nData yang dihapus tidak dapat dikembalikan.`,
    );

    if (!confirmed) return;

    setErrorMessage("");
    setMessage("");

    startTransition(async () => {
      try {
        const result = await deleteTable({
          branchSlug,
          tableId: table._id,
        });

        if (!result.success) {
          setErrorMessage(result.message);
          return;
        }

        setMessage(result.message);
        router.refresh();
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
      }
    });
  }

  const statistics = [
    {
      label: "Total Meja",
      value: stats.total,
      icon: Armchair,
      detail: "Semua meja terdaftar",
      width: "w-1/4",
    },
    {
      label: "Tersedia",
      value: stats.available,
      icon: Check,
      detail: "Siap digunakan",
      width: "w-1/2",
    },
    {
      label: "Sedang Terisi",
      value: stats.occupied,
      icon: Users,
      detail: "Status meja saat ini",
      width: "w-2/5",
    },
    {
      label: "Dipublikasikan",
      value: stats.published,
      icon: Eye,
      detail: "Aktif di halaman publik",
      width: "w-3/5",
    },
  ];

  return (
    <div
      className={`${theme.page} mx-auto w-full max-w-[1600px] space-y-8 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8 2xl:px-10`}
    >
      {/* Header */}
      <header className="flex min-w-0 flex-col gap-5 rounded-2xl border border-[#B8C0C4]/10 bg-[#34383B]/25 p-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:p-6 lg:p-7">
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#B8C0C4] sm:tracking-[0.22em]">
            <Armchair className="size-4 shrink-0" />
            Operasional Cabang
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#E7E9EA] sm:text-3xl lg:text-4xl">
            Pengaturan Meja
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#B8C0C4] sm:text-base">
            Kelola meja, kapasitas, fasilitas, dan status ketersediaan untuk{" "}
            <span className="font-medium text-[#E7E9EA]">{branchName}</span>.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-medium tracking-[0.16em] text-[#B8C0C4]/80 sm:text-xs sm:tracking-[0.18em]">
            <span className="size-1.5 shrink-0 rounded-full bg-[#B8C0C4]" />
            MODERN FUTURISTIC
            <span className="text-[#666D71]">/</span>
            TABLE MANAGEMENT
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={isPending}
          className={`${theme.button} sm:shrink-0`}
        >
          <Plus className="size-4" />
          Tambah Meja
        </button>
      </header>

      {/* Notifikasi sukses */}
      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3.5 text-sm text-emerald-300 sm:px-5"
        >
          <Check className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{message}</span>

          <button
            type="button"
            aria-label="Tutup pesan"
            onClick={() => setMessage("")}
            className="shrink-0 text-emerald-200 transition hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Notifikasi error di luar modal */}
      {errorMessage && !isModalOpen && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3.5 text-sm text-rose-300 sm:px-5"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{errorMessage}</span>

          <button
            type="button"
            aria-label="Tutup pesan error"
            onClick={() => setErrorMessage("")}
            className="shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Statistik */}
      <section className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className={`group relative min-w-0 overflow-hidden rounded-2xl p-4 transition duration-300 hover:border-[#B8C0C4]/35 sm:p-5 lg:p-6 ${theme.panel}`}
            >
              <div className="pointer-events-none absolute -right-7 -top-7 size-24 rounded-full border border-[#B8C0C4]/[0.07] transition group-hover:scale-125" />

              <div className="relative flex items-center justify-between gap-3">
                <span className="min-w-0 text-sm leading-5 text-[#B8C0C4]">{stat.label}</span>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#B8C0C4]/15 bg-[#1D1F20]/60">
                  <Icon className="size-4 text-[#B8C0C4]" />
                </div>
              </div>

              <div className="relative mt-4 flex items-end gap-2">
                <span className="text-3xl font-semibold tracking-tight text-[#E7E9EA] sm:text-4xl">
                  {stat.value}
                </span>
                <span className="mb-1 text-[10px] tracking-[0.14em] text-[#666D71]">MEJA</span>
              </div>

              <p className="relative mt-2 text-xs leading-5 text-[#B8C0C4]/70">{stat.detail}</p>

              <div
                className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300 group-hover:w-full ${stat.width} bg-[#666D71]`}
              />
            </article>
          );
        })}
      </section>

      {/* Pencarian dan filter */}
      <section className={`min-w-0 rounded-2xl p-4 sm:p-5 lg:p-6 ${theme.panel}`}>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#B8C0C4]/15 bg-[#1D1F20]/50">
            <Search className="size-4 text-[#B8C0C4]" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#E7E9EA]">Pencarian & Filter</h2>
            <p className="mt-1 text-xs text-[#B8C0C4]/70">
              Cari berdasarkan nomor meja, fasilitas, area, dan status.
            </p>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative min-w-0">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#666D71]" />
            <input
              aria-label="Cari meja"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Nomor meja, fasilitas..."
              className={`${theme.input} pl-10`}
            />
          </div>

          <select
            aria-label="Filter area"
            value={areaFilter}
            onChange={(event) => {
              setAreaFilter(event.target.value as "all" | TableArea);
              setCurrentPage(1);
            }}
            className={theme.input}
          >
            <option value="all">Semua area</option>
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
            <option value="vip">VIP Room</option>
          </select>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as "all" | TableStatus);
              setCurrentPage(1);
            }}
            className={theme.input}
          >
            <option value="all">Semua status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter publikasi"
            value={publicationFilter}
            onChange={(event) => {
              setPublicationFilter(event.target.value as "all" | "active" | "inactive");
              setCurrentPage(1);
            }}
            className={theme.input}
          >
            <option value="all">Semua publikasi</option>
            <option value="active">Dipublikasikan</option>
            <option value="inactive">Disembunyikan</option>
          </select>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-[#B8C0C4]/15 pt-4 text-xs text-[#B8C0C4] min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between">
          <span>
            Menampilkan{" "}
            <strong className="font-semibold text-[#E7E9EA]">
              {filteredTables.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + TABLES_PER_PAGE, filteredTables.length)}
            </strong>{" "}
            dari <strong className="font-semibold text-[#E7E9EA]">{filteredTables.length}</strong>{" "}
            hasil
            <span className="text-[#666D71]"> · </span>
            {initialTables.length} meja total
          </span>

          {isPending && (
            <span className="inline-flex items-center gap-2">
              <LoaderCircle className="size-3.5 animate-spin" />
              Menyimpan perubahan...
            </span>
          )}
        </div>
      </section>

      {/* Daftar meja */}
      {filteredTables.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#B8C0C4]/25 bg-[#34383B]/35 px-5 py-12 text-center sm:px-8 sm:py-16">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-[#B8C0C4]/15 bg-[#34383B]">
            <Coffee className="size-6 text-[#B8C0C4]" />
          </div>

          <h2 className="mt-5 font-semibold text-[#E7E9EA]">
            {initialTables.length === 0 ? "Belum ada meja" : "Meja tidak ditemukan"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#B8C0C4]">
            {initialTables.length === 0
              ? "Mulai dengan menambahkan meja pertama untuk cabang ini."
              : "Coba ubah kata kunci pencarian atau filter yang digunakan."}
          </p>

          {initialTables.length === 0 && (
            <button type="button" onClick={openCreateModal} className={`${theme.button} mt-6`}>
              <Plus className="size-4" />
              Tambah Meja Pertama
            </button>
          )}
        </section>
      ) : (
        <>
          <section className="min-w-0 overflow-hidden rounded-2xl border border-[#B8C0C4]/20 bg-[#34383B]/60 shadow-[0_16px_50px_rgba(0,0,0,0.16)]">
            <div className="hidden grid-cols-[minmax(180px,1.5fr)_minmax(110px,0.8fr)_minmax(100px,0.7fr)_minmax(150px,1fr)_minmax(180px,1fr)] gap-4 border-b border-[#B8C0C4]/15 bg-[#1D1F20] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8C0C4] xl:grid xl:px-6">
              <span>Nomor Meja</span>
              <span>Area</span>
              <span>Kapasitas</span>
              <span>Status</span>
              <span className="text-right">Aksi</span>
            </div>

            <div className="divide-y divide-[#B8C0C4]/10">
              {paginatedTables.map((table, index) => {
                const previousTable = paginatedTables[index - 1];
                const showAreaHeading = !previousTable || previousTable.area !== table.area;
                const areaStyle = getAreaStyle(table.area);
                const areaTableCount = filteredTables.filter(
                  (item) => item.area === table.area,
                ).length;

                return (
                  <div key={table._id}>
                    {showAreaHeading && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B8C0C4]/10 bg-[#1D1F20]/55 px-4 py-3 sm:px-5 lg:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={`h-8 w-1 shrink-0 rounded-full ${areaStyle.marker}`} />
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-xl border ${areaStyle.badge}`}
                          >
                            {table.area === "indoor" ? (
                              <Armchair className="size-4" />
                            ) : table.area === "outdoor" ? (
                              <Trees className="size-4" />
                            ) : (
                              <Crown className="size-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-[#E7E9EA]">
                              {TABLE_AREA_LABELS[table.area]}
                            </h3>
                            <p className="mt-0.5 text-[11px] text-[#B8C0C4]/65">
                              {table.area === "indoor"
                                ? "Area dalam ruangan"
                                : table.area === "outdoor"
                                  ? "Area luar ruangan"
                                  : "Area VIP eksklusif"}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${areaStyle.badge}`}
                        >
                          {areaTableCount} meja
                        </span>
                      </div>
                    )}

                    <article
                      className={`grid min-w-0 gap-4 border-l-2 p-4 transition-colors hover:bg-[#666D71]/10 sm:gap-5 sm:p-5 lg:p-6 xl:grid-cols-[minmax(180px,1.5fr)_minmax(110px,0.8fr)_minmax(100px,0.7fr)_minmax(150px,1fr)_minmax(180px,1fr)] xl:items-center ${
                        table.area === "indoor"
                          ? "border-l-slate-300/50"
                          : table.area === "outdoor"
                            ? "border-l-emerald-400/60"
                            : "border-l-violet-400/60"
                      }`}
                    >
                      {/* Identitas meja */}
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#B8C0C4]/20 bg-[#1D1F20]/70 sm:size-12">
                          <Armchair className="size-5 text-[#B8C0C4]" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="break-words font-semibold text-[#E7E9EA]">
                              Meja {table.tableNumber}
                            </h3>

                            {!table.isActive && (
                              <span className="rounded-md border border-[#B8C0C4]/20 bg-[#1D1F20]/50 px-1.5 py-0.5 text-[10px] text-[#B8C0C4]">
                                Tersembunyi
                              </span>
                            )}
                          </div>

                          {table.amenities.length > 0 && (
                            <p className="mt-2 break-words text-xs leading-5 text-[#B8C0C4]/75">
                              {table.amenities.join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Area */}
                      <div className="min-w-0 rounded-xl border border-[#B8C0C4]/10 bg-[#1D1F20]/25 px-3 py-2.5 xl:border-0 xl:bg-transparent xl:px-0 xl:py-0">
                        <span className="text-xs text-[#B8C0C4]/70 xl:hidden">Area</span>
                        <p className="mt-1 text-sm text-[#E7E9EA] xl:mt-0">
                          {TABLE_AREA_LABELS[table.area]}
                        </p>
                      </div>

                      {/* Kapasitas */}
                      <div className="min-w-0 rounded-xl border border-[#B8C0C4]/10 bg-[#1D1F20]/25 px-3 py-2.5 xl:border-0 xl:bg-transparent xl:px-0 xl:py-0">
                        <span className="text-xs text-[#B8C0C4]/70 xl:hidden">Kapasitas</span>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#E7E9EA] xl:mt-0">
                          <Users className="size-3.5 shrink-0 text-[#B8C0C4]" />
                          {table.capacity} orang
                        </p>
                      </div>

                      {/* Status */}
                      <div className="min-w-0 space-y-3">
                        <span
                          className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(table.status)}`}
                        >
                          <span className="size-1.5 shrink-0 rounded-full bg-current" />
                          {getStatusLabel(table.status)}
                        </span>

                        <div className="relative">
                          <select
                            aria-label={`Ubah status meja ${table.tableNumber}`}
                            value={table.status}
                            disabled={isPending}
                            onChange={(event) =>
                              handleStatusChange(table, event.target.value as TableStatus)
                            }
                            className="w-full appearance-none rounded-lg border border-[#B8C0C4]/20 bg-[#1D1F20] px-3 py-2.5 pr-9 text-xs text-[#E7E9EA] outline-none transition focus:border-[#B8C0C4]/60 disabled:opacity-50"
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status.value} value={status.value}>
                                {status.label}
                              </option>
                            ))}
                          </select>

                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-[#B8C0C4]" />
                        </div>
                      </div>

                      {/* Aksi */}
                      <div className="flex min-w-0 flex-wrap items-center gap-2 xl:justify-end">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handlePublicationToggle(table)}
                          title={table.isActive ? "Sembunyikan dari publik" : "Tampilkan ke publik"}
                          className={`${theme.buttonSecondary} flex-1 sm:flex-none`}
                        >
                          {table.isActive ? (
                            <EyeOff className="size-3.5 shrink-0" />
                          ) : (
                            <Eye className="size-3.5 shrink-0" />
                          )}
                          {table.isActive ? "Sembunyikan" : "Publikasikan"}
                        </button>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => openEditModal(table)}
                          aria-label={`Edit meja ${table.tableNumber}`}
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#B8C0C4]/20 bg-[#1D1F20]/60 text-[#E7E9EA] transition hover:border-[#B8C0C4]/50 hover:bg-[#666D71]/30 disabled:opacity-50"
                        >
                          <Pencil className="size-4" />
                        </button>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(table)}
                          aria-label={`Hapus meja ${table.tableNumber}`}
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-rose-400/20 bg-rose-400/[0.04] text-rose-300 transition hover:bg-rose-400/10 disabled:opacity-50"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      {/* Deskripsi dan tanggal */}
                      <div className="min-w-0 border-t border-[#B8C0C4]/10 pt-3 text-xs leading-6 text-[#B8C0C4]/80 xl:col-span-5">
                        <p className="break-words">{table.description || "Belum ada deskripsi."}</p>

                        <p className="mt-1 text-[11px] text-[#666D71]">
                          Diperbarui {formatDate(table.updatedAt)}
                        </p>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </section>

          {filteredTables.length > 0 && (
            <nav
              aria-label="Pagination daftar meja"
              className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#B8C0C4]/15 bg-[#34383B]/40 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
            >
              <p className="text-xs text-[#B8C0C4]">
                Halaman <span className="font-semibold text-[#E7E9EA]">{safeCurrentPage}</span> dari{" "}
                <span className="font-semibold text-[#E7E9EA]">{totalPages}</span>
              </p>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={safeCurrentPage <= 1}
                  className={`${theme.buttonSecondary} flex-1 sm:flex-none`}
                >
                  <ChevronLeft className="size-4" />
                  Sebelumnya
                </button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, index) => index + 1)
                    .filter(
                      (page) =>
                        totalPages <= 5 ||
                        page === 1 ||
                        page === totalPages ||
                        Math.abs(page - safeCurrentPage) <= 1,
                    )
                    .map((page, index, pages) => {
                      const previousPage = pages[index - 1];
                      const showEllipsis = previousPage !== undefined && page - previousPage > 1;

                      return (
                        <span key={page} className="contents">
                          {showEllipsis && (
                            <span className="px-0.5 text-xs text-[#666D71]" aria-hidden="true">
                              …
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            aria-current={safeCurrentPage === page ? "page" : undefined}
                            aria-label={`Halaman ${page}`}
                            className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl border text-xs font-semibold transition ${
                              safeCurrentPage === page
                                ? "border-[#B8C0C4] bg-[#B8C0C4] text-[#1D1F20]"
                                : "border-[#B8C0C4]/20 bg-[#1D1F20]/60 text-[#B8C0C4] hover:border-[#B8C0C4]/50 hover:text-[#E7E9EA]"
                            }`}
                          >
                            {page}
                          </button>
                        </span>
                      );
                    })}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={safeCurrentPage >= totalPages}
                  className={`${theme.buttonSecondary} flex-1 sm:flex-none`}
                >
                  Berikutnya
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      {/* Modal tambah / edit */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-md sm:p-5 lg:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="table-modal-title"
            className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#B8C0C4]/25 bg-[#1D1F20] text-[#E7E9EA] shadow-[0_24px_100px_rgba(0,0,0,0.6)] sm:max-h-[90dvh] sm:rounded-3xl"
          >
            {/* Modal header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#B8C0C4]/15 bg-[#1D1F20] px-4 py-4 sm:px-6 sm:py-5 md:px-7">
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B8C0C4] sm:text-xs sm:tracking-[0.18em]">
                  {branchName}
                </p>

                <h2
                  id="table-modal-title"
                  className="mt-2 text-lg font-semibold tracking-tight text-[#E7E9EA] sm:text-xl"
                >
                  {editingTable ? "Edit Informasi Meja" : "Tambah Meja Baru"}
                </h2>

                <p className="mt-1.5 text-xs leading-5 text-[#B8C0C4] sm:text-sm">
                  Lengkapi informasi meja dan pengaturan publikasinya.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isPending}
                aria-label="Tutup formulir"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#B8C0C4]/20 bg-[#34383B]/60 text-[#E7E9EA] transition hover:bg-[#666D71]/40 disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Form utama */}
            <form
              onSubmit={handleSubmit}
              className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6 md:px-7"
            >
              {/* Informasi utama */}
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#B8C0C4]/20 bg-[#34383B]">
                    <Armchair className="size-4 text-[#B8C0C4]" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#E7E9EA]">Informasi Meja</h3>
                    <p className="mt-1 text-xs text-[#B8C0C4]">Nomor, kapasitas, dan area meja</p>
                  </div>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                  <div className="min-w-0">
                    <label htmlFor="table-number" className={theme.label}>
                      Nomor Meja <span className="text-rose-400">*</span>
                    </label>

                    <input
                      id="table-number"
                      required
                      maxLength={30}
                      value={form.tableNumber}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          tableNumber: event.target.value,
                        }))
                      }
                      placeholder="Contoh: 01"
                      className={theme.input}
                    />

                    {fieldErrors.tableNumber?.[0] && (
                      <p className="mt-2 text-xs leading-5 text-rose-300">
                        {fieldErrors.tableNumber[0]}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="table-capacity" className={theme.label}>
                      Kapasitas <span className="text-rose-400">*</span>
                    </label>

                    <div className="relative">
                      <input
                        id="table-capacity"
                        type="number"
                        required
                        min={1}
                        max={100}
                        step={1}
                        value={form.capacity}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            capacity: event.target.value,
                          }))
                        }
                        className={`${theme.input} pr-20`}
                      />

                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#B8C0C4]">
                        orang
                      </span>
                    </div>

                    {fieldErrors.capacity?.[0] && (
                      <p className="mt-2 text-xs leading-5 text-rose-300">
                        {fieldErrors.capacity[0]}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="table-area" className={theme.label}>
                      Area Meja <span className="text-rose-400">*</span>
                    </label>

                    <select
                      id="table-area"
                      value={form.area}
                      onChange={(event) => {
                        const nextArea = event.target.value as TableArea;

                        setForm((current) => ({
                          ...current,
                          area: nextArea,
                          // Saat membuat meja baru, nomor mengikuti urutan area yang dipilih.
                          // Saat mengedit, nomor yang sudah ada tidak diubah otomatis.
                          ...(!editingTable
                            ? { tableNumber: getNextTableNumber(nextArea, initialTables) }
                            : {}),
                        }));
                      }}
                      className={theme.input}
                    >
                      <option value="indoor">Indoor</option>
                      <option value="outdoor">Outdoor</option>
                      <option value="vip">VIP Room</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label htmlFor="table-description" className={theme.label}>
                  Deskripsi
                </label>

                <textarea
                  id="table-description"
                  rows={3}
                  maxLength={500}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Jelaskan posisi atau karakteristik meja..."
                  className={`${theme.input} min-h-24 resize-y leading-6`}
                />

                <p className="mt-2 text-right text-xs text-[#B8C0C4]/70">
                  {form.description.length}/500 karakter
                </p>

                {fieldErrors.description?.[0] && (
                  <p className="mt-2 text-xs leading-5 text-rose-300">
                    {fieldErrors.description[0]}
                  </p>
                )}
              </div>

              {/* Fasilitas */}
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-[#E7E9EA]">Fasilitas Meja</h3>
                  <p className="mt-1.5 text-xs leading-5 text-[#B8C0C4]">
                    Pilih fasilitas yang tersedia atau tambahkan fasilitas sendiri sesuai kondisi
                    meja. Tidak ada batas jumlah fasilitas di antarmuka.
                  </p>
                </div>

                {/* Fasilitas bawaan */}
                <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-3">
                  {AMENITIES.map((amenity) => {
                    const checked = form.amenities.some(
                      (item) => item.toLowerCase() === amenity.toLowerCase(),
                    );

                    return (
                      <button
                        key={amenity}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleAmenity(amenity)}
                        className={`flex min-h-11 min-w-0 items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-xs transition ${
                          checked
                            ? "border-[#B8C0C4]/55 bg-[#666D71]/35 font-medium text-[#E7E9EA]"
                            : "border-[#B8C0C4]/15 bg-[#34383B]/40 text-[#B8C0C4] hover:border-[#B8C0C4]/35 hover:bg-[#34383B]"
                        }`}
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? "border-[#B8C0C4] bg-[#B8C0C4] text-[#1D1F20]"
                              : "border-[#666D71]"
                          }`}
                        >
                          {checked && <Check className="size-3" />}
                        </span>

                        <span className="break-words">{amenity}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Input fasilitas custom */}
                <div className="mt-4 flex flex-col gap-2 min-[420px]:flex-row">
                  <input
                    type="text"
                    maxLength={100}
                    value={customAmenity}
                    onChange={(event) => {
                      setCustomAmenity(event.target.value);
                      setCustomAmenityError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addCustomAmenity();
                      }
                    }}
                    placeholder="Contoh: Area smoking, dekat kasir..."
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400/50"
                  />

                  <button
                    type="button"
                    onClick={addCustomAmenity}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    <Plus className="size-4" />
                    Tambah
                  </button>
                </div>

                {customAmenityError && (
                  <p className="mt-2 text-sm text-red-400">{customAmenityError}</p>
                )}

                {/* Fasilitas terpilih */}
                <div className="mt-5 rounded-xl border border-[#B8C0C4]/15 bg-[#1D1F20]/45 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold text-[#E7E9EA]">Fasilitas Terpilih</h4>

                    <span className="rounded-full border border-[#B8C0C4]/20 bg-[#34383B] px-2.5 py-1 text-[11px] text-[#B8C0C4]">
                      {form.amenities.length} fasilitas
                    </span>
                  </div>

                  {form.amenities.length === 0 ? (
                    <p className="mt-3 text-xs leading-5 text-[#B8C0C4]/65">
                      Belum ada fasilitas yang dipilih. Pilih fasilitas di atas atau tambahkan
                      fasilitas sendiri.
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {form.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[#B8C0C4]/20 bg-[#34383B]/70 py-1.5 pl-3 pr-1.5 text-xs text-[#E7E9EA]"
                        >
                          <span className="break-words">{amenity}</span>

                          <button
                            type="button"
                            onClick={() => removeAmenity(amenity)}
                            aria-label={`Hapus fasilitas ${amenity}`}
                            className="flex size-6 shrink-0 items-center justify-center rounded-md text-[#B8C0C4] transition hover:bg-rose-400/10 hover:text-rose-300"
                          >
                            <X className="size-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {fieldErrors.amenities?.[0] && (
                  <p className="mt-2 text-xs leading-5 text-rose-300">{fieldErrors.amenities[0]}</p>
                )}
              </div>

              {/* Status dan publikasi */}
              <div className="grid min-w-0 grid-cols-1 gap-5 border-t border-[#B8C0C4]/10 pt-6 sm:grid-cols-2 sm:gap-6">
                <div className="min-w-0">
                  <label htmlFor="table-status" className={theme.label}>
                    Status Meja
                  </label>

                  <select
                    id="table-status"
                    value={form.status}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        status: event.target.value as TableStatus,
                      }))
                    }
                    className={theme.input}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>

                  <p className="mt-2 text-xs leading-5 text-[#B8C0C4]/70">
                    Status diperbarui manual oleh admin.
                  </p>
                </div>

                <div className="min-w-0">
                  <span className={theme.label}>Publikasi</span>

                  <button
                    type="button"
                    aria-pressed={form.isActive}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        isActive: !current.isActive,
                      }))
                    }
                    className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-sm transition ${
                      form.isActive
                        ? "border-[#B8C0C4]/35 bg-[#666D71]/25 text-[#E7E9EA]"
                        : "border-[#B8C0C4]/15 bg-[#1D1F20]/60 text-[#B8C0C4]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5 text-left">
                      {form.isActive ? (
                        <Eye className="size-4 shrink-0 text-[#E7E9EA]" />
                      ) : (
                        <EyeOff className="size-4 shrink-0 text-[#B8C0C4]" />
                      )}

                      <span className="leading-5">
                        {form.isActive ? "Tampilkan ke publik" : "Sembunyikan"}
                      </span>
                    </span>

                    <span
                      className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                        form.isActive ? "bg-[#B8C0C4]" : "bg-[#666D71]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 size-4 rounded-full transition ${
                          form.isActive ? "left-[18px] bg-[#1D1F20]" : "left-0.5 bg-[#E7E9EA]"
                        }`}
                      />
                    </span>
                  </button>

                  <p className="mt-2 text-xs leading-5 text-[#B8C0C4]/70">
                    Meja nonaktif tidak ditampilkan di halaman publik.
                  </p>
                </div>
              </div>

              {/* Error di dalam modal */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-3.5 py-3.5 text-sm text-rose-300"
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" />
                  <span className="min-w-0 flex-1 break-words">{errorMessage}</span>

                  <button
                    type="button"
                    aria-label="Tutup pesan error"
                    onClick={() => setErrorMessage("")}
                    className="shrink-0"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {/* Tombol modal */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#B8C0C4]/15 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isPending}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#B8C0C4]/20 bg-[#34383B]/50 px-5 py-3 text-sm font-medium text-[#E7E9EA] transition hover:bg-[#666D71]/30 disabled:opacity-50 sm:min-w-28"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className={`${theme.button} sm:min-w-44`}
                >
                  {isPending ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}

                  {isPending ? "Menyimpan..." : editingTable ? "Simpan Perubahan" : "Tambah Meja"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
