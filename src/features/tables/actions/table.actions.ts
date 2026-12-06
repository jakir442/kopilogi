"use server";

import { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getAdminBranchAccess } from "@/lib/auth/branch-access";
import { connectToDatabase } from "@/lib/mongodb";
import { Table } from "@/features/tables/models/table.model";

const tableAreas = ["indoor", "outdoor", "vip"] as const;

const tableStatuses = ["available", "occupied", "reserved", "maintenance"] as const;

const branchSlugSchema = z
  .string()
  .trim()
  .min(1, "Cabang wajib dipilih.")
  .max(100, "Slug cabang tidak valid.")
  .regex(/^[a-z0-9-]+$/, "Slug cabang tidak valid.");

const tableIdSchema = z.string().refine((value) => Types.ObjectId.isValid(value), {
  message: "ID meja tidak valid.",
});

const tableInputSchema = z.object({
  branchSlug: branchSlugSchema,
  tableNumber: z
    .string()
    .trim()
    .min(1, "Nomor meja wajib diisi.")
    .max(30, "Nomor meja maksimal 30 karakter."),
  name: z.string().trim().max(100, "Nama meja maksimal 100 karakter.").default(""),
  capacity: z.coerce
    .number()
    .int("Kapasitas harus berupa bilangan bulat.")
    .min(1, "Kapasitas minimal 1 orang.")
    .max(100, "Kapasitas maksimal 100 orang."),
  area: z.enum(tableAreas),
  description: z.string().trim().max(500, "Deskripsi maksimal 500 karakter.").default(""),
  amenities: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Nama fasilitas tidak boleh kosong.")
        .max(100, "Nama fasilitas maksimal 100 karakter."),
    )
    .default([]),
  status: z.enum(tableStatuses).default("available"),
  isActive: z.boolean().default(true),
});

const statusInputSchema = z.object({
  branchSlug: branchSlugSchema,
  tableId: tableIdSchema,
  status: z.enum(tableStatuses),
});

const deleteInputSchema = z.object({
  branchSlug: branchSlugSchema,
  tableId: tableIdSchema,
});

export type TableActionResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string[] | undefined>;
};

function validationFailure(error: z.ZodError): TableActionResult {
  return {
    success: false,
    message: "Periksa kembali data yang kamu masukkan.",
    errors: error.flatten().fieldErrors,
  };
}

function revalidateTablePaths(branchSlug: string) {
  revalidatePath(`/admin/${branchSlug}`);
  revalidatePath(`/${branchSlug}`);
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function getAreaLabel(area: (typeof tableAreas)[number]): string {
  const labels = {
    indoor: "Indoor",
    outdoor: "Outdoor",
    vip: "VIP",
  };

  return labels[area];
}

function getDuplicateTableMessage(tableNumber: string, area: (typeof tableAreas)[number]): string {
  return `Nomor meja ${tableNumber} sudah digunakan di area ${getAreaLabel(area)}.`;
}

async function getAuthorizedBranch(slug: string) {
  const access = await getAdminBranchAccess(slug);

  if (!access.branch) {
    return null;
  }

  return access.branch;
}

/**
 * Membuat meja baru pada cabang yang diizinkan.
 */
export async function createTable(input: unknown): Promise<TableActionResult> {
  const parsed = tableInputSchema.safeParse(input);

  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  const values = parsed.data;

  // Pemeriksaan akses berada di luar try/catch agar redirect
  // dari Next.js tidak tertelan.
  const branch = await getAuthorizedBranch(values.branchSlug);

  if (!branch) {
    return {
      success: false,
      message: "Cabang tidak ditemukan atau tidak dapat diakses.",
    };
  }

  await connectToDatabase();

  try {
    const branchId = new Types.ObjectId(branch._id);

    const existingTable = await Table.findOne({
      branchId,
      area: values.area,
      tableNumber: values.tableNumber,
    })
      .select("_id")
      .lean()
      .exec();

    if (existingTable) {
      return {
        success: false,
        message: getDuplicateTableMessage(values.tableNumber, values.area),
      };
    }

    await Table.create({
      branchId: branchId,
      tableNumber: values.tableNumber,
      name: values.name,
      capacity: values.capacity,
      area: values.area,
      description: values.description,
      amenities: [...new Set(values.amenities)],
      status: values.status,
      isActive: values.isActive,
    });

    revalidateTablePaths(values.branchSlug);

    return {
      success: true,
      message: "Meja berhasil ditambahkan.",
    };
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      return {
        success: false,
        message: getDuplicateTableMessage(values.tableNumber, values.area),
      };
    }

    console.error("[createTable]", error);

    return {
      success: false,
      message: "Terjadi kesalahan saat menambahkan meja.",
    };
  }
}

/**
 * Memperbarui informasi meja.
 */
export async function updateTable(tableId: string, input: unknown): Promise<TableActionResult> {
  const parsedId = tableIdSchema.safeParse(tableId);
  const parsed = tableInputSchema.safeParse(input);

  if (!parsedId.success) {
    return {
      success: false,
      message: "ID meja tidak valid.",
    };
  }

  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  const values = parsed.data;
  const branch = await getAuthorizedBranch(values.branchSlug);

  if (!branch) {
    return {
      success: false,
      message: "Cabang tidak ditemukan atau tidak dapat diakses.",
    };
  }

  await connectToDatabase();

  try {
    const branchId = new Types.ObjectId(branch._id);
    const currentTableId = new Types.ObjectId(parsedId.data);

    const existingTable = await Table.findOne({
      branchId,
      area: values.area,
      tableNumber: values.tableNumber,
      _id: { $ne: currentTableId },
    })
      .select("_id")
      .lean()
      .exec();

    if (existingTable) {
      return {
        success: false,
        message: getDuplicateTableMessage(values.tableNumber, values.area),
      };
    }

    const table = await Table.findOneAndUpdate(
      {
        _id: new Types.ObjectId(parsedId.data),
        branchId: new Types.ObjectId(branch._id),
      },
      {
        $set: {
          tableNumber: values.tableNumber,
          name: values.name,
          capacity: values.capacity,
          area: values.area,
          description: values.description,
          amenities: [...new Set(values.amenities)],
          status: values.status,
          isActive: values.isActive,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .lean()
      .exec();

    if (!table) {
      return {
        success: false,
        message: "Meja tidak ditemukan di cabang ini.",
      };
    }

    revalidateTablePaths(values.branchSlug);

    return {
      success: true,
      message: "Data meja berhasil diperbarui.",
    };
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      return {
        success: false,
        message: "Nomor meja tersebut sudah digunakan di cabang ini.",
      };
    }

    console.error("[updateTable]", error);

    return {
      success: false,
      message: "Terjadi kesalahan saat memperbarui meja.",
    };
  }
}

/**
 * Mengubah status meja secara manual.
 */
export async function updateTableStatus(input: unknown): Promise<TableActionResult> {
  const parsed = statusInputSchema.safeParse(input);

  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  const values = parsed.data;
  const branch = await getAuthorizedBranch(values.branchSlug);

  if (!branch) {
    return {
      success: false,
      message: "Cabang tidak ditemukan atau tidak dapat diakses.",
    };
  }

  await connectToDatabase();

  const table = await Table.findOneAndUpdate(
    {
      _id: new Types.ObjectId(values.tableId),
      branchId: new Types.ObjectId(branch._id),
    },
    {
      $set: { status: values.status },
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .lean()
    .exec();

  if (!table) {
    return {
      success: false,
      message: "Meja tidak ditemukan di cabang ini.",
    };
  }

  revalidateTablePaths(values.branchSlug);

  return {
    success: true,
    message: "Status meja berhasil diperbarui.",
  };
}

/**
 * Menghapus meja dari cabang yang diizinkan.
 */
export async function deleteTable(input: unknown): Promise<TableActionResult> {
  const parsed = deleteInputSchema.safeParse(input);

  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  const values = parsed.data;
  const branch = await getAuthorizedBranch(values.branchSlug);

  if (!branch) {
    return {
      success: false,
      message: "Cabang tidak ditemukan atau tidak dapat diakses.",
    };
  }

  await connectToDatabase();

  const table = await Table.findOneAndDelete({
    _id: new Types.ObjectId(values.tableId),
    branchId: new Types.ObjectId(branch._id),
  })
    .lean()
    .exec();

  if (!table) {
    return {
      success: false,
      message: "Meja tidak ditemukan di cabang ini.",
    };
  }

  revalidateTablePaths(values.branchSlug);

  return {
    success: true,
    message: "Meja berhasil dihapus.",
  };
}
