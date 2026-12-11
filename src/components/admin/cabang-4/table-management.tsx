"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import type { FormEvent } from "react";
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
  Eye,
  EyeOff,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  Trees,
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

/**
 * Tema Cabang 4 — Kopilogi Tasik.
 * Konsep: Contemporary Cozy (tema terang).
 *
 * Warm Paper  : #F4F3EF  (latar halaman, area dalam kartu)
 * Pure White  : #FFFFFF  (kartu dan panel)
 * Soft Stone  : #D8D9D3  (border)
 * Sage Gray   : #858B84  (teks redup, aksen netral)
 * Moss Green  : #4A6B53  (aksen utama), hover #385640
 * Charcoal    : #2C302E  (teks gelap), #444444 (teks sekunder)
 */
const theme = {
  page: "min-w-0 w-full text-[#2C302E]",

  panel: "border border-[#D8D9D3] bg-white shadow-[0_8px_30px_rgba(44,48,46,0.06)]",

  input:
    "w-full min-w-0 rounded-xl border border-[#D8D9D3] bg-white px-3.5 py-3 text-sm text-[#2C302E] outline-none transition placeholder:text-[#858B84] focus:border-[#4A6B53] focus:ring-2 focus:ring-[#4A6B53]/15 disabled:cursor-not-allowed disabled:opacity-50",

  label: "mb-2 block text-sm font-semibold text-[#2C302E]",

  button:
    "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#4A6B53] bg-[#4A6B53] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:border-[#385640] hover:bg-[#385640] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F3EF] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto",

  buttonSecondary:
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#D8D9D3] bg-white px-3 py-2.5 text-xs font-semibold text-[#2C302E] transition hover:border-[#4A6B53]/50 hover:bg-[#F4F3EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]/25 disabled:cursor-not-allowed disabled:opacity-50",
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
      .map(Number),
  );

  let nextNumber = 1;

  while (usedNumbers.has(nextNumber)) {
    nextNumber += 1;
  }

  return String(nextNumber).padStart(2, "0");
}

function getStatusLabel(status: TableStatus): string {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status;
}

function getStatusStyle(status: TableStatus): string {
  switch (status) {
    case "available":
      return "border-emerald-300 bg-emerald-50 text-emerald-700";
    case "occupied":
      return "border-amber-300 bg-amber-50 text-amber-700";
    case "reserved":
      return "border-sky-300 bg-sky-50 text-sky-700";
    case "maintenance":
      return "border-rose-300 bg-rose-50 text-rose-700";
  }
}

function getAreaStyle(area: TableArea): {
  badge: string;
  icon: string;
  border: string;
} {
  switch (area) {
    case "indoor":
      return {
        badge: "border-slate-300 bg-slate-100 text-slate-700",
        icon: "text-slate-600",
        border: "border-l-slate-400",
      };

    case "outdoor":
      return {
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        icon: "text-emerald-600",
        border: "border-l-emerald-500",
      };

    case "vip":
      return {
        badge: "border-violet-200 bg-violet-50 text-violet-700",
        icon: "text-violet-600",
        border: "border-l-violet-500",
      };
  }
}

function getAreaIcon(area: TableArea) {
  switch (area) {
    case "indoor":
      return Armchair;
    case "outdoor":
      return Trees;
    case "vip":
      return Crown;
  }
}

const AREA_ORDER: Record<TableArea, number> = {
  indoor: 0,
  outdoor: 1,
  vip: 2,
};

const TABLES_PER_PAGE = 5;

function formatDate(value: string | Date): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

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
   * initialTables menjadi sumber data utama.
   * Tidak ada state lokal tables dan tidak perlu
   * menyinkronkan props menggunakan useEffect.
   */
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState<"all" | TableArea>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TableStatus>("all");
  const [publicationFilter, setPublicationFilter] = useState<"all" | "active" | "inactive">("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<TableData | null>(null);
  const [form, setForm] = useState<TableFormValues>(EMPTY_FORM);

  const [customAmenity, setCustomAmenity] = useState("");
  const [customAmenityError, setCustomAmenityError] = useState("");

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [currentPage, setCurrentPage] = useState(1);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!message) return;

    const timeout = setTimeout(() => setMessage(""), 10000);
    return () => clearTimeout(timeout);
  }, [message]);

  useEffect(() => {
    if (!errorMessage) return;

    const timeout = setTimeout(() => setErrorMessage(""), 10000);
    return () => clearTimeout(timeout);
  }, [errorMessage]);

  const filteredTables = useMemo(() => {
    const keyword = search.trim().toLowerCase();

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
        const areaDifference = AREA_ORDER[a.area] - AREA_ORDER[b.area];

        if (areaDifference !== 0) return areaDifference;

        return new Intl.Collator("id", {
          numeric: true,
          sensitivity: "base",
        }).compare(a.tableNumber, b.tableNumber);
      });
  }, [initialTables, search, areaFilter, statusFilter, publicationFilter]);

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

  const areaCounts = useMemo(() => {
    const counts: Record<TableArea, number> = {
      indoor: 0,
      outdoor: 0,
      vip: 0,
    };

    filteredTables.forEach((table) => {
      counts[table.area] += 1;
    });

    return counts;
  }, [filteredTables]);

  function resetPage() {
    setCurrentPage(1);
  }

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
        setCurrentPage(1);

        // Daftar meja akan diperbarui melalui initialTables.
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
        setCurrentPage(1);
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
      accent: "border-l-[#858B84]",
    },
    {
      label: "Tersedia",
      value: stats.available,
      icon: Check,
      detail: "Siap digunakan",
      accent: "border-l-emerald-500",
    },
    {
      label: "Sedang Terisi",
      value: stats.occupied,
      icon: Users,
      detail: "Status meja saat ini",
      accent: "border-l-amber-500",
    },
    {
      label: "Dipublikasikan",
      value: stats.published,
      icon: Eye,
      detail: "Aktif di halaman publik",
      accent: "border-l-sky-500",
    },
  ];

  return (
    <div
      className={`${theme.page} mx-auto w-full max-w-[1600px] space-y-7 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8 2xl:px-10`}
    >
      {/* Header */}
      <header className="relative flex min-w-0 flex-col gap-5 overflow-hidden rounded-2xl border border-[#D8D9D3] bg-gradient-to-br from-white via-[#F8F7F3] to-[#ECEBE4] p-5 shadow-[0_12px_40px_rgba(44,48,46,0.08)] sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full border border-[#4A6B53]/15" />
        <div className="pointer-events-none absolute -right-5 -top-9 size-32 rounded-full border border-[#4A6B53]/15" />

        <div className="relative min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#4A6B53]">
            <Coffee className="size-4 shrink-0" />
            Operasional Cabang
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#2C302E] sm:text-3xl lg:text-4xl">
            Pengaturan Meja
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#444444] sm:text-base">
            Kelola meja, kapasitas, fasilitas, dan status ketersediaan untuk{" "}
            <span className="font-bold text-[#2C302E]">{branchName}</span>.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-[#444444] sm:text-xs">
            <span className="size-1.5 rounded-full bg-[#4A6B53]" />
            CONTEMPORARY COZY
            <span className="text-[#858B84]">/</span>
            TABLE MANAGEMENT
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={isPending}
          className={`${theme.button} relative sm:shrink-0`}
        >
          <Plus className="size-4" />
          Tambah Meja
        </button>
      </header>

      {/* Notifikasi */}
      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-800 sm:px-5"
        >
          <Check className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{message}</span>
          <button
            type="button"
            aria-label="Tutup pesan"
            onClick={() => setMessage("")}
            className="shrink-0 text-emerald-700 transition hover:text-emerald-950"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {errorMessage && !isModalOpen && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3.5 text-sm text-rose-800 sm:px-5"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{errorMessage}</span>
          <button
            type="button"
            aria-label="Tutup pesan error"
            onClick={() => setErrorMessage("")}
            className="shrink-0 text-rose-700 transition hover:text-rose-950"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Statistik */}
      <section className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className={`group relative min-w-0 overflow-hidden rounded-2xl border border-[#D8D9D3] border-l-4 ${stat.accent} bg-white p-5 shadow-[0_8px_25px_rgba(44,48,46,0.06)] transition hover:-translate-y-0.5 hover:bg-[#FBFAF7] sm:p-6`}
            >
              <div className="pointer-events-none absolute -right-7 -top-7 size-24 rounded-full border border-[#4A6B53]/10 transition group-hover:scale-125" />

              <div className="relative flex items-center justify-between gap-3">
                <span className="min-w-0 text-sm font-semibold leading-5 text-[#444444]">
                  {stat.label}
                </span>

                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D9D3] bg-[#F4F3EF]">
                  <Icon className="size-4 text-[#4A6B53]" />
                </div>
              </div>

              <div className="relative mt-4 flex items-end gap-2">
                <span className="text-3xl font-bold tracking-tight text-[#2C302E] sm:text-4xl">
                  {stat.value}
                </span>
                <span className="mb-1 text-[10px] font-bold tracking-[0.14em] text-[#858B84]">
                  MEJA
                </span>
              </div>

              <p className="relative mt-2 text-xs leading-5 text-[#444444]/80">{stat.detail}</p>
            </article>
          );
        })}
      </section>

      {/* Pencarian dan filter */}
      <section className={`min-w-0 rounded-2xl p-4 sm:p-6 ${theme.panel}`}>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D9D3] bg-[#F4F3EF]">
            <Search className="size-4 text-[#4A6B53]" />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#2C302E]">Pencarian & Filter</h2>
            <p className="mt-1 text-xs leading-5 text-[#444444]/80">
              Cari berdasarkan nomor meja, fasilitas, area, dan status.
            </p>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative min-w-0">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#858B84]" />
            <input
              aria-label="Cari meja"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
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
              resetPage();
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
              resetPage();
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
              resetPage();
            }}
            className={theme.input}
          >
            <option value="all">Semua publikasi</option>
            <option value="active">Dipublikasikan</option>
            <option value="inactive">Disembunyikan</option>
          </select>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-[#D8D9D3] pt-4 text-xs text-[#444444] min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between">
          <span>
            Menampilkan{" "}
            <strong className="font-bold text-[#2C302E]">
              {filteredTables.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + TABLES_PER_PAGE, filteredTables.length)}
            </strong>{" "}
            dari <strong className="font-bold text-[#2C302E]">{filteredTables.length}</strong> meja
            yang sesuai filter
          </span>

          {isPending && (
            <span className="inline-flex items-center gap-2 font-medium text-[#4A6B53]">
              <LoaderCircle className="size-3.5 animate-spin" />
              Menyimpan perubahan...
            </span>
          )}
        </div>
      </section>

      {/* Daftar meja */}
      {filteredTables.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#B9BBB3] bg-white px-5 py-12 text-center shadow-sm sm:px-8 sm:py-16">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-[#D8D9D3] bg-[#F4F3EF]">
            <Coffee className="size-6 text-[#4A6B53]" />
          </div>

          <h2 className="mt-5 font-bold text-[#2C302E]">
            {initialTables.length === 0 ? "Belum ada meja" : "Meja tidak ditemukan"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#444444]">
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
        <section className="min-w-0 space-y-5">
          {/* Ringkasan area */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                {
                  area: "indoor",
                  description: "Area dalam ruangan",
                },
                {
                  area: "outdoor",
                  description: "Area luar ruangan",
                },
                {
                  area: "vip",
                  description: "Area eksklusif VIP",
                },
              ] as const
            ).map(({ area, description }) => {
              const AreaIcon = getAreaIcon(area);
              const areaStyle = getAreaStyle(area);
              const isSelected = areaFilter === area;

              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => {
                    setAreaFilter(isSelected ? "all" : area);
                    resetPage();
                  }}
                  aria-pressed={isSelected}
                  className={`flex min-w-0 items-center gap-3 rounded-2xl border p-4 text-left transition sm:p-5 ${
                    isSelected
                      ? "border-[#4A6B53] bg-[#4A6B53]/10 ring-1 ring-[#4A6B53]/30"
                      : "border-[#D8D9D3] bg-white hover:border-[#4A6B53]/50 hover:bg-[#F4F3EF]"
                  }`}
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${areaStyle.badge}`}
                  >
                    <AreaIcon className={`size-5 ${areaStyle.icon}`} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[#2C302E]">
                      {TABLE_AREA_LABELS[area]}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-[#444444]/80">
                      {description}
                    </span>
                  </span>

                  <span className="shrink-0 rounded-lg border border-[#D8D9D3] bg-[#F4F3EF] px-2.5 py-1.5 text-sm font-bold tabular-nums text-[#2C302E]">
                    {areaCounts[area]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Kartu meja */}
          {paginatedTables.map((table) => {
            const areaStyle = getAreaStyle(table.area);
            const AreaIcon = getAreaIcon(table.area);

            return (
              <article
                key={table._id}
                className={`group min-w-0 overflow-hidden rounded-2xl border border-[#D8D9D3] border-l-4 ${areaStyle.border} bg-white shadow-[0_8px_26px_rgba(44,48,46,0.07)] transition hover:bg-[#FDFCFA]`}
              >
                {/* Header kartu */}
                <div className="flex min-w-0 flex-col gap-4 border-b border-[#D8D9D3] bg-[#F4F3EF]/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#D8D9D3] bg-white">
                      <Armchair className="size-5 text-[#4A6B53]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-lg font-bold text-[#2C302E] sm:text-xl">
                          Meja {table.tableNumber}
                        </h3>

                        {!table.isActive && (
                          <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800">
                            Tersembunyi
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-[#858B84]">ID meja: {table._id}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${areaStyle.badge}`}
                    >
                      <AreaIcon className={`size-3.5 ${areaStyle.icon}`} />
                      {TABLE_AREA_LABELS[table.area]}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(table.status)}`}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {getStatusLabel(table.status)}
                    </span>
                  </div>
                </div>

                {/* Informasi utama */}
                <div className="grid min-w-0 grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#D8D9D3] bg-[#F4F3EF] p-3.5">
                      <span className="text-xs font-medium text-[#858B84]">Kapasitas</span>

                      <p className="mt-2 flex items-center gap-2 text-base font-bold text-[#2C302E]">
                        <Users className="size-4 shrink-0 text-[#4A6B53]" />
                        {table.capacity} orang
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#D8D9D3] bg-[#F4F3EF] p-3.5">
                      <span className="text-xs font-medium text-[#858B84]">Publikasi</span>

                      <p
                        className={`mt-2 flex items-center gap-2 text-sm font-bold ${
                          table.isActive ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {table.isActive ? (
                          <Eye className="size-4 shrink-0" />
                        ) : (
                          <EyeOff className="size-4 shrink-0" />
                        )}
                        {table.isActive ? "Ditampilkan" : "Disembunyikan"}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 rounded-xl border border-[#D8D9D3] bg-[#F4F3EF] p-3.5 sm:p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4A6B53]">
                      Deskripsi Meja
                    </h4>

                    <p className="mt-2 break-words text-sm leading-6 text-[#2C302E]/90">
                      {table.description || "Belum ada deskripsi meja."}
                    </p>
                  </div>
                </div>

                {/* Fasilitas */}
                <div className="mx-4 mb-4 rounded-xl border border-[#D8D9D3] bg-[#F4F3EF]/70 p-4 sm:mx-5 sm:mb-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4A6B53]">
                      Fasilitas Meja
                    </h4>

                    <span className="rounded-full border border-[#D8D9D3] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#444444]">
                      {table.amenities.length} fasilitas
                    </span>
                  </div>

                  {table.amenities.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {table.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[#D8D9D3] bg-white px-3 py-2 text-xs font-medium text-[#2C302E]"
                        >
                          <Check className="size-3.5 shrink-0 text-[#4A6B53]" />
                          <span className="break-words">{amenity}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs leading-5 text-[#858B84]">
                      Belum ada fasilitas yang ditambahkan untuk meja ini.
                    </p>
                  )}
                </div>

                {/* Kontrol dan aksi */}
                <div className="grid min-w-0 grid-cols-1 gap-4 border-t border-[#D8D9D3] bg-[#F4F3EF]/50 p-4 sm:p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] xl:items-end">
                  <div className="min-w-0">
                    <label
                      htmlFor={`table-status-${table._id}`}
                      className="mb-2 block text-xs font-semibold text-[#444444]"
                    >
                      Ubah Status Meja
                    </label>

                    <div className="relative">
                      <select
                        id={`table-status-${table._id}`}
                        aria-label={`Ubah status meja ${table.tableNumber}`}
                        value={table.status}
                        disabled={isPending}
                        onChange={(event) =>
                          handleStatusChange(table, event.target.value as TableStatus)
                        }
                        className="w-full appearance-none rounded-xl border border-[#D8D9D3] bg-white px-3.5 py-3 pr-10 text-sm font-medium text-[#2C302E] outline-none transition focus:border-[#4A6B53] focus:ring-2 focus:ring-[#4A6B53]/15 disabled:opacity-50"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>

                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#4A6B53]" />
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-wrap gap-2 xl:justify-end">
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
                      title="Edit meja"
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D9D3] bg-white text-[#2C302E] transition hover:border-[#4A6B53]/60 hover:bg-[#F4F3EF] disabled:opacity-50"
                    >
                      <Pencil className="size-4" />
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(table)}
                      aria-label={`Hapus meja ${table.tableNumber}`}
                      title="Hapus meja"
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-300 bg-rose-50 text-rose-700 transition hover:bg-rose-100 hover:text-rose-900 disabled:opacity-50"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-[#858B84] xl:col-span-2">
                    Terakhir diperbarui: {formatDate(table.updatedAt)}
                  </p>
                </div>
              </article>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman daftar meja"
              className="flex flex-col gap-4 rounded-2xl border border-[#D8D9D3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <p className="text-xs leading-5 text-[#444444]">
                Halaman <strong className="text-[#2C302E]">{safeCurrentPage}</strong> dari{" "}
                <strong className="text-[#2C302E]">{totalPages}</strong>
              </p>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={safeCurrentPage <= 1}
                  className={`${theme.buttonSecondary} disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <ChevronLeft className="size-4" />
                  Sebelumnya
                </button>

                <span className="inline-flex min-w-10 items-center justify-center rounded-lg border border-[#4A6B53] bg-[#4A6B53] px-3 py-2.5 text-xs font-bold tabular-nums text-white">
                  {safeCurrentPage}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={safeCurrentPage >= totalPages}
                  className={`${theme.buttonSecondary} disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  Berikutnya
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </nav>
          )}
        </section>
      )}

      {/* Modal tambah / edit */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#2C302E]/60 p-3 backdrop-blur-md sm:p-5 lg:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="table-modal-title"
            className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D8D9D3] bg-[#F4F3EF] text-[#2C302E] shadow-[0_24px_100px_rgba(44,48,46,0.35)] sm:max-h-[90dvh] sm:rounded-3xl"
          >
            {/* Modal header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#D8D9D3] bg-gradient-to-r from-white to-[#F4F3EF] px-4 py-4 sm:px-6 sm:py-5 md:px-7">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A6B53] sm:text-xs sm:tracking-[0.18em]">
                  {branchName}
                </p>

                <h2
                  id="table-modal-title"
                  className="mt-2 text-lg font-bold tracking-tight text-[#2C302E] sm:text-xl"
                >
                  {editingTable ? "Edit Informasi Meja" : "Tambah Meja Baru"}
                </h2>

                <p className="mt-1.5 text-xs leading-5 text-[#444444] sm:text-sm">
                  Lengkapi informasi meja dan pengaturan publikasinya.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isPending}
                aria-label="Tutup formulir"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D9D3] bg-white text-[#2C302E] transition hover:bg-[#F4F3EF] disabled:opacity-50"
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
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D9D3] bg-white">
                    <Armchair className="size-4 text-[#4A6B53]" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#2C302E]">Informasi Meja</h3>
                    <p className="mt-1 text-xs text-[#444444]">Nomor, kapasitas, dan area meja</p>
                  </div>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                  <div className="min-w-0">
                    <label htmlFor="table-number" className={theme.label}>
                      Nomor Meja <span className="text-rose-600">*</span>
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
                      <p className="mt-2 text-xs leading-5 text-rose-700">
                        {fieldErrors.tableNumber[0]}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="table-capacity" className={theme.label}>
                      Kapasitas <span className="text-rose-600">*</span>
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

                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#858B84]">
                        orang
                      </span>
                    </div>

                    {fieldErrors.capacity?.[0] && (
                      <p className="mt-2 text-xs leading-5 text-rose-700">
                        {fieldErrors.capacity[0]}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="table-area" className={theme.label}>
                      Area Meja <span className="text-rose-600">*</span>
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

                <p className="mt-2 text-right text-xs text-[#858B84]">
                  {form.description.length}/500 karakter
                </p>

                {fieldErrors.description?.[0] && (
                  <p className="mt-2 text-xs leading-5 text-rose-700">
                    {fieldErrors.description[0]}
                  </p>
                )}
              </div>

              {/* Fasilitas */}
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-[#2C302E]">Fasilitas Meja</h3>
                  <p className="mt-1.5 text-xs leading-5 text-[#444444]">
                    Pilih fasilitas yang tersedia atau tambahkan fasilitas sendiri sesuai kondisi
                    meja.
                  </p>
                </div>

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
                            ? "border-[#4A6B53] bg-[#4A6B53]/10 font-semibold text-[#2C302E] shadow-sm"
                            : "border-[#D8D9D3] bg-white text-[#444444] hover:border-[#4A6B53]/50 hover:bg-[#F4F3EF]"
                        }`}
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? "border-[#4A6B53] bg-[#4A6B53] text-white"
                              : "border-[#858B84] bg-white"
                          }`}
                        >
                          {checked && <Check className="size-3" />}
                        </span>

                        <span className="break-words">{amenity}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Fasilitas custom */}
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
                    className={`${theme.input} min-w-0 flex-1`}
                  />

                  <button type="button" onClick={addCustomAmenity} className={theme.button}>
                    <Plus className="size-4" />
                    Tambah
                  </button>
                </div>

                {customAmenityError && (
                  <p className="mt-2 text-sm text-rose-700">{customAmenityError}</p>
                )}

                {/* Fasilitas terpilih */}
                <div className="mt-5 rounded-xl border border-[#D8D9D3] bg-white/70 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-[#2C302E]">Fasilitas Terpilih</h4>

                    <span className="rounded-full border border-[#D8D9D3] bg-[#F4F3EF] px-2.5 py-1 text-[11px] font-semibold text-[#444444]">
                      {form.amenities.length} fasilitas
                    </span>
                  </div>

                  {form.amenities.length === 0 ? (
                    <p className="mt-3 text-xs leading-5 text-[#858B84]">
                      Belum ada fasilitas yang dipilih. Pilih fasilitas di atas atau tambahkan
                      fasilitas sendiri.
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {form.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[#D8D9D3] bg-[#F4F3EF] py-1.5 pl-3 pr-1.5 text-xs font-medium text-[#2C302E]"
                        >
                          <span className="break-words">{amenity}</span>

                          <button
                            type="button"
                            onClick={() => removeAmenity(amenity)}
                            aria-label={`Hapus fasilitas ${amenity}`}
                            className="flex size-6 shrink-0 items-center justify-center rounded-md text-[#444444] transition hover:bg-rose-100 hover:text-rose-700"
                          >
                            <X className="size-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {fieldErrors.amenities?.[0] && (
                  <p className="mt-2 text-xs leading-5 text-rose-700">{fieldErrors.amenities[0]}</p>
                )}
              </div>

              {/* Status dan publikasi */}
              <div className="grid min-w-0 grid-cols-1 gap-5 border-t border-[#D8D9D3] pt-6 sm:grid-cols-2 sm:gap-6">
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

                  <p className="mt-2 text-xs leading-5 text-[#858B84]">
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
                    className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-sm font-medium transition ${
                      form.isActive
                        ? "border-[#4A6B53] bg-[#4A6B53]/10 text-[#2C302E]"
                        : "border-[#D8D9D3] bg-white text-[#444444]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5 text-left">
                      {form.isActive ? (
                        <Eye className="size-4 shrink-0 text-[#4A6B53]" />
                      ) : (
                        <EyeOff className="size-4 shrink-0 text-[#858B84]" />
                      )}

                      <span className="leading-5">
                        {form.isActive ? "Tampilkan ke publik" : "Sembunyikan"}
                      </span>
                    </span>

                    <span
                      className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                        form.isActive ? "bg-[#4A6B53]" : "bg-[#B9BBB3]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition ${
                          form.isActive ? "left-[18px]" : "left-0.5"
                        }`}
                      />
                    </span>
                  </button>

                  <p className="mt-2 text-xs leading-5 text-[#858B84]">
                    Meja nonaktif tidak ditampilkan di halaman publik.
                  </p>
                </div>
              </div>

              {/* Error di dalam modal */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-3.5 text-sm text-rose-800"
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" />
                  <span className="min-w-0 flex-1 break-words">{errorMessage}</span>

                  <button
                    type="button"
                    aria-label="Tutup pesan error"
                    onClick={() => setErrorMessage("")}
                    className="shrink-0 text-rose-700 hover:text-rose-950"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {/* Tombol modal */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#D8D9D3] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isPending}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D8D9D3] bg-white px-5 py-3 text-sm font-semibold text-[#2C302E] transition hover:border-[#4A6B53]/50 hover:bg-[#F4F3EF] disabled:opacity-50 sm:min-w-28"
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
