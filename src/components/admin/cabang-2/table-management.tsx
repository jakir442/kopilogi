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

const theme = {
  page: "min-w-0 w-full text-[#FFF4E4]",

  panel: "border border-[#E5C69B]/25 bg-[#513A2A] shadow-[0_12px_36px_rgba(20,12,7,0.22)]",

  input:
    "w-full min-w-0 rounded-xl border border-[#C6A783]/35 bg-[#241812] px-3.5 py-3 text-sm text-[#FFF4E4] outline-none transition placeholder:text-[#C6A783] focus:border-[#E6A16F] focus:ring-2 focus:ring-[#E6A16F]/25 disabled:cursor-not-allowed disabled:opacity-50",

  label: "mb-2 block text-sm font-semibold text-[#FFF4E4]",

  button:
    "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D58D5F] bg-[#B96F43] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:border-[#E8AD82] hover:bg-[#CA8051] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0C9A6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#38271D] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto",

  buttonSecondary:
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#D7B894]/35 bg-[#38271D] px-3 py-2.5 text-xs font-semibold text-[#FFF4E4] transition hover:border-[#E5C69B] hover:bg-[#624833] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6A16F]/50 disabled:cursor-not-allowed disabled:opacity-50",
};

function getStatusLabel(status: TableStatus): string {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status;
}

function getStatusStyle(status: TableStatus): string {
  switch (status) {
    case "available":
      return "border-emerald-300/45 bg-emerald-950/65 text-emerald-200";
    case "occupied":
      return "border-amber-300/45 bg-amber-950/65 text-amber-200";
    case "reserved":
      return "border-sky-300/45 bg-sky-950/65 text-sky-200";
    case "maintenance":
      return "border-rose-300/45 bg-rose-950/65 text-rose-200";
  }
}

function getAreaStyle(area: TableArea): {
  badge: string;
  marker: string;
  icon: string;
  surface: string;
  border: string;
} {
  switch (area) {
    case "indoor":
      return {
        badge: "border-slate-300/35 bg-slate-300/10 text-slate-200",
        marker: "bg-slate-300",
        icon: "text-slate-200",
        surface: "bg-[#38271D]",
        border: "border-l-slate-300",
      };

    case "outdoor":
      return {
        badge: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
        marker: "bg-emerald-400",
        icon: "text-emerald-300",
        surface: "bg-[#302D21]",
        border: "border-l-emerald-400",
      };

    case "vip":
      return {
        badge: "border-violet-400/35 bg-violet-400/10 text-violet-300",
        marker: "bg-violet-400",
        icon: "text-violet-300",
        surface: "bg-[#302438]",
        border: "border-l-violet-400",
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
    setForm({ ...EMPTY_FORM, amenities: [] });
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
      accent: "border-l-[#D5B58A]",
    },
    {
      label: "Tersedia",
      value: stats.available,
      icon: Check,
      detail: "Siap digunakan",
      accent: "border-l-emerald-400",
    },
    {
      label: "Sedang Terisi",
      value: stats.occupied,
      icon: Users,
      detail: "Status meja saat ini",
      accent: "border-l-amber-400",
    },
    {
      label: "Dipublikasikan",
      value: stats.published,
      icon: Eye,
      detail: "Aktif di halaman publik",
      accent: "border-l-sky-400",
    },
  ];

  return (
    <div
      className={`${theme.page} mx-auto w-full max-w-[1600px] space-y-7 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8 2xl:px-10`}
    >
      {/* Header */}
      <header className="relative flex min-w-0 flex-col gap-5 overflow-hidden rounded-2xl border border-[#D7B894]/30 bg-gradient-to-br from-[#624833] via-[#513A2A] to-[#38271D] p-5 shadow-[0_18px_50px_rgba(20,12,7,0.3)] sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full border border-[#E5C69B]/15" />
        <div className="pointer-events-none absolute -right-5 -top-9 size-32 rounded-full border border-[#E5C69B]/15" />

        <div className="relative min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F0C99D]">
            <Coffee className="size-4 shrink-0" />
            Operasional Waroeng
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#FFF4E4] sm:text-3xl lg:text-4xl">
            Pengaturan Meja
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#F0DEC7] sm:text-base">
            Kelola meja, kapasitas, fasilitas, dan status ketersediaan untuk{" "}
            <span className="font-bold text-white">{branchName}</span>.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-[#E5C69B] sm:text-xs">
            <span className="size-1.5 rounded-full bg-[#E6A16F]" />
            WAROENG KOPILOGI
            <span className="text-[#E6A16F]">/</span>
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
          className="flex items-start gap-3 rounded-xl border border-emerald-300/45 bg-emerald-950/55 px-4 py-3.5 text-sm text-emerald-100 sm:px-5"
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

      {errorMessage && !isModalOpen && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-300/45 bg-rose-950/55 px-4 py-3.5 text-sm text-rose-100 sm:px-5"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{errorMessage}</span>
          <button
            type="button"
            aria-label="Tutup pesan error"
            onClick={() => setErrorMessage("")}
            className="shrink-0 text-rose-200 hover:text-white"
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
              className={`group relative min-w-0 overflow-hidden rounded-2xl border border-[#D7B894]/30 border-l-4 ${stat.accent} bg-[#513A2A] p-5 shadow-[0_8px_25px_rgba(20,12,7,0.15)] transition hover:-translate-y-0.5 hover:bg-[#624833] sm:p-6`}
            >
              <div className="pointer-events-none absolute -right-7 -top-7 size-24 rounded-full border border-[#E5C69B]/10 transition group-hover:scale-125" />

              <div className="relative flex items-center justify-between gap-3">
                <span className="min-w-0 text-sm font-semibold leading-5 text-[#F0DEC7]">
                  {stat.label}
                </span>

                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E5C69B]/30 bg-[#38271D]">
                  <Icon className="size-4 text-[#F0C99D]" />
                </div>
              </div>

              <div className="relative mt-4 flex items-end gap-2">
                <span className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {stat.value}
                </span>
                <span className="mb-1 text-[10px] font-bold tracking-[0.14em] text-[#E5C69B]">
                  MEJA
                </span>
              </div>

              <p className="relative mt-2 text-xs leading-5 text-[#E8D4BC]">{stat.detail}</p>
            </article>
          );
        })}
      </section>

      {/* Pencarian dan filter */}
      <section className={`min-w-0 rounded-2xl p-4 sm:p-6 ${theme.panel}`}>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E5C69B]/30 bg-[#38271D]">
            <Search className="size-4 text-[#F0C99D]" />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-bold text-white">Pencarian & Filter</h2>
            <p className="mt-1 text-xs leading-5 text-[#E8D4BC]">
              Cari berdasarkan nomor meja, fasilitas, area, dan status.
            </p>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative min-w-0">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#D9A579]" />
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

        <div className="mt-5 flex flex-col gap-3 border-t border-[#E5C69B]/25 pt-4 text-xs text-[#E8D4BC] min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between">
          <span>
            Menampilkan{" "}
            <strong className="font-bold text-white">
              {filteredTables.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + TABLES_PER_PAGE, filteredTables.length)}
            </strong>{" "}
            dari <strong className="font-bold text-white">{filteredTables.length}</strong> meja yang
            sesuai filter
          </span>

          {isPending && (
            <span className="inline-flex items-center gap-2 font-medium text-[#F0C99D]">
              <LoaderCircle className="size-3.5 animate-spin" />
              Menyimpan perubahan...
            </span>
          )}
        </div>
      </section>

      {/* Daftar meja */}
      {filteredTables.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#E5C69B]/40 bg-[#513A2A] px-5 py-12 text-center shadow-sm sm:px-8 sm:py-16">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-[#E5C69B]/35 bg-[#38271D]">
            <Coffee className="size-6 text-[#F0C99D]" />
          </div>

          <h2 className="mt-5 font-bold text-white">
            {initialTables.length === 0 ? "Belum ada meja" : "Meja tidak ditemukan"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#E8D4BC]">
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
                      ? "border-[#E6A16F] bg-[#624833] ring-1 ring-[#E6A16F]/30"
                      : "border-[#D7B894]/25 bg-[#38271D] hover:border-[#E5C69B]/60 hover:bg-[#513A2A]"
                  }`}
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${areaStyle.badge}`}
                  >
                    <AreaIcon className={`size-5 ${areaStyle.icon}`} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-white">
                      {TABLE_AREA_LABELS[area]}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-[#D7B894]">
                      {description}
                    </span>
                  </span>

                  <span className="shrink-0 rounded-lg border border-[#E5C69B]/25 bg-[#241812] px-2.5 py-1.5 text-sm font-bold tabular-nums text-[#FFF4E4]">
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
                className={`group min-w-0 overflow-hidden rounded-2xl border border-[#D7B894]/30 border-l-4 ${areaStyle.border} bg-[#513A2A] shadow-[0_8px_26px_rgba(20,12,7,0.16)] transition hover:border-t-[#E5C69B]/60 hover:bg-[#59402E]`}
              >
                {/* Header kartu */}
                <div className="flex min-w-0 flex-col gap-4 border-b border-[#E5C69B]/20 bg-[#38271D]/75 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#E5C69B]/30 bg-[#241812]">
                      <Armchair className="size-5 text-[#F0C99D]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-lg font-bold text-white sm:text-xl">
                          Meja {table.tableNumber}
                        </h3>

                        {!table.isActive && (
                          <span className="rounded-md border border-amber-300/40 bg-amber-950/60 px-2 py-1 text-[10px] font-semibold text-amber-100">
                            Tersembunyi
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-[#D7B894]">ID meja: {table._id}</p>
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
                    <div className="rounded-xl border border-[#E5C69B]/20 bg-[#38271D] p-3.5">
                      <span className="text-xs font-medium text-[#D7B894]">Kapasitas</span>

                      <p className="mt-2 flex items-center gap-2 text-base font-bold text-white">
                        <Users className="size-4 shrink-0 text-[#F0C99D]" />
                        {table.capacity} orang
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E5C69B]/20 bg-[#38271D] p-3.5">
                      <span className="text-xs font-medium text-[#D7B894]">Publikasi</span>

                      <p
                        className={`mt-2 flex items-center gap-2 text-sm font-bold ${
                          table.isActive ? "text-emerald-200" : "text-amber-200"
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

                  <div className="min-w-0 rounded-xl border border-[#E5C69B]/20 bg-[#38271D] p-3.5 sm:p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#F0C99D]">
                      Deskripsi Meja
                    </h4>

                    <p className="mt-2 break-words text-sm leading-6 text-[#F0DEC7]">
                      {table.description || "Belum ada deskripsi meja."}
                    </p>
                  </div>
                </div>

                {/* Fasilitas */}
                <div className="mx-4 mb-4 rounded-xl border border-[#E5C69B]/20 bg-[#38271D]/70 p-4 sm:mx-5 sm:mb-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#F0C99D]">
                      Fasilitas Meja
                    </h4>

                    <span className="rounded-full border border-[#E5C69B]/25 bg-[#241812] px-2.5 py-1 text-[10px] font-semibold text-[#E8D4BC]">
                      {table.amenities.length} fasilitas
                    </span>
                  </div>

                  {table.amenities.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {table.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[#D7B894]/25 bg-[#513A2A] px-3 py-2 text-xs font-medium text-[#FFF4E4]"
                        >
                          <Check className="size-3.5 shrink-0 text-[#E6A16F]" />
                          <span className="break-words">{amenity}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs leading-5 text-[#D7B894]">
                      Belum ada fasilitas yang ditambahkan untuk meja ini.
                    </p>
                  )}
                </div>

                {/* Kontrol dan aksi */}
                <div className="grid min-w-0 grid-cols-1 gap-4 border-t border-[#E5C69B]/20 bg-[#38271D]/45 p-4 sm:p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] xl:items-end">
                  <div className="min-w-0">
                    <label
                      htmlFor={`table-status-${table._id}`}
                      className="mb-2 block text-xs font-semibold text-[#E8D4BC]"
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
                        className="w-full appearance-none rounded-xl border border-[#C6A783]/35 bg-[#241812] px-3.5 py-3 pr-10 text-sm font-medium text-[#FFF4E4] outline-none transition focus:border-[#E6A16F] focus:ring-2 focus:ring-[#E6A16F]/25 disabled:opacity-50"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>

                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#F0C99D]" />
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
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E5C69B]/35 bg-[#241812] text-[#FFF4E4] transition hover:border-[#F0C99D] hover:bg-[#624833] disabled:opacity-50"
                    >
                      <Pencil className="size-4" />
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(table)}
                      aria-label={`Hapus meja ${table.tableNumber}`}
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-300/40 bg-rose-950/35 text-rose-200 transition hover:bg-rose-900/70 hover:text-white disabled:opacity-50"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-[#D7B894] xl:col-span-2">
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
              className="flex flex-col gap-4 rounded-2xl border border-[#D7B894]/30 bg-[#38271D] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <p className="text-xs leading-5 text-[#D7B894]">
                Halaman <strong className="text-white">{safeCurrentPage}</strong> dari{" "}
                <strong className="text-white">{totalPages}</strong>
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

                <span className="inline-flex min-w-10 items-center justify-center rounded-lg border border-[#E5C69B]/25 bg-[#241812] px-3 py-2.5 text-xs font-bold tabular-nums text-white">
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
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#160F0B]/85 p-3 backdrop-blur-md sm:p-5 lg:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="table-modal-title"
            className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E5C69B]/35 bg-[#38271D] text-[#FFF4E4] shadow-[0_24px_100px_rgba(0,0,0,0.6)] sm:max-h-[90dvh] sm:rounded-3xl"
          >
            {/* Modal header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E5C69B]/25 bg-gradient-to-r from-[#624833] to-[#38271D] px-4 py-4 sm:px-6 sm:py-5 md:px-7">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F0C99D] sm:text-xs sm:tracking-[0.18em]">
                  {branchName}
                </p>

                <h2
                  id="table-modal-title"
                  className="mt-2 text-lg font-bold tracking-tight text-white sm:text-xl"
                >
                  {editingTable ? "Edit Informasi Meja" : "Tambah Meja Baru"}
                </h2>

                <p className="mt-1.5 text-xs leading-5 text-[#F0DEC7] sm:text-sm">
                  Lengkapi informasi meja dan pengaturan publikasinya.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isPending}
                aria-label="Tutup formulir"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E5C69B]/35 bg-[#38271D] text-white transition hover:bg-[#624833] disabled:opacity-50"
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
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E5C69B]/30 bg-[#624833]">
                    <Armchair className="size-4 text-[#FFE0B7]" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white">Informasi Meja</h3>
                    <p className="mt-1 text-xs text-[#E8D4BC]">Nomor, kapasitas, dan area meja</p>
                  </div>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                  <div className="min-w-0">
                    <label htmlFor="table-number" className={theme.label}>
                      Nomor Meja <span className="text-rose-300">*</span>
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
                      <p className="mt-2 text-xs leading-5 text-rose-200">
                        {fieldErrors.tableNumber[0]}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="table-capacity" className={theme.label}>
                      Kapasitas <span className="text-rose-300">*</span>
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

                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#E5C69B]">
                        orang
                      </span>
                    </div>

                    {fieldErrors.capacity?.[0] && (
                      <p className="mt-2 text-xs leading-5 text-rose-200">
                        {fieldErrors.capacity[0]}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="table-area" className={theme.label}>
                      Area Meja <span className="text-rose-300">*</span>
                    </label>

                    <select
                      id="table-area"
                      value={form.area}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          area: event.target.value as TableArea,
                        }))
                      }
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

                <p className="mt-2 text-right text-xs text-[#E5C69B]">
                  {form.description.length}/500 karakter
                </p>

                {fieldErrors.description?.[0] && (
                  <p className="mt-2 text-xs leading-5 text-rose-200">
                    {fieldErrors.description[0]}
                  </p>
                )}
              </div>

              {/* Fasilitas */}
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-white">Fasilitas Meja</h3>
                  <p className="mt-1.5 text-xs leading-5 text-[#E8D4BC]">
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
                            ? "border-[#E6A16F] bg-[#784B32] font-semibold text-white shadow-sm"
                            : "border-[#D7B894]/30 bg-[#513A2A] text-[#F0DEC7] hover:border-[#E5C69B]/70 hover:bg-[#624833]"
                        }`}
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? "border-[#F0C99D] bg-[#F0C99D] text-[#241812]"
                              : "border-[#D7B894]/70 bg-[#241812]"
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
                  <p className="mt-2 text-sm text-rose-200">{customAmenityError}</p>
                )}

                {/* Fasilitas terpilih */}
                <div className="mt-5 rounded-xl border border-[#E5C69B]/25 bg-[#241812]/70 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-white">Fasilitas Terpilih</h4>

                    <span className="rounded-full border border-[#E5C69B]/35 bg-[#513A2A] px-2.5 py-1 text-[11px] font-semibold text-[#F0DEC7]">
                      {form.amenities.length} fasilitas
                    </span>
                  </div>

                  {form.amenities.length === 0 ? (
                    <p className="mt-3 text-xs leading-5 text-[#D7B894]">
                      Belum ada fasilitas yang dipilih. Pilih fasilitas di atas atau tambahkan
                      fasilitas sendiri.
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {form.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[#E5C69B]/35 bg-[#513A2A] py-1.5 pl-3 pr-1.5 text-xs font-medium text-white"
                        >
                          <span className="break-words">{amenity}</span>

                          <button
                            type="button"
                            onClick={() => removeAmenity(amenity)}
                            aria-label={`Hapus fasilitas ${amenity}`}
                            className="flex size-6 shrink-0 items-center justify-center rounded-md text-[#F0DEC7] transition hover:bg-rose-900/70 hover:text-white"
                          >
                            <X className="size-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {fieldErrors.amenities?.[0] && (
                  <p className="mt-2 text-xs leading-5 text-rose-200">{fieldErrors.amenities[0]}</p>
                )}
              </div>

              {/* Status dan publikasi */}
              <div className="grid min-w-0 grid-cols-1 gap-5 border-t border-[#E5C69B]/25 pt-6 sm:grid-cols-2 sm:gap-6">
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

                  <p className="mt-2 text-xs leading-5 text-[#D7B894]">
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
                        ? "border-[#E6A16F]/70 bg-[#624833] text-white"
                        : "border-[#D7B894]/35 bg-[#241812]/60 text-[#F0DEC7]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5 text-left">
                      {form.isActive ? (
                        <Eye className="size-4 shrink-0 text-[#F0C99D]" />
                      ) : (
                        <EyeOff className="size-4 shrink-0 text-[#D7B894]" />
                      )}

                      <span className="leading-5">
                        {form.isActive ? "Tampilkan ke publik" : "Sembunyikan"}
                      </span>
                    </span>

                    <span
                      className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                        form.isActive ? "bg-[#F0C99D]" : "bg-[#624833]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 size-4 rounded-full transition ${
                          form.isActive ? "left-[18px] bg-[#38271D]" : "left-0.5 bg-[#FFF4E4]"
                        }`}
                      />
                    </span>
                  </button>

                  <p className="mt-2 text-xs leading-5 text-[#D7B894]">
                    Meja nonaktif tidak ditampilkan di halaman publik.
                  </p>
                </div>
              </div>

              {/* Error di dalam modal */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-300/45 bg-rose-950/55 px-3.5 py-3.5 text-sm text-rose-100"
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" />
                  <span className="min-w-0 flex-1 break-words">{errorMessage}</span>

                  <button
                    type="button"
                    aria-label="Tutup pesan error"
                    onClick={() => setErrorMessage("")}
                    className="shrink-0 text-rose-200 hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {/* Tombol modal */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#E5C69B]/25 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isPending}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D7B894]/35 bg-[#513A2A] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#E5C69B]/70 hover:bg-[#624833] disabled:opacity-50 sm:min-w-28"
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
