import "server-only";

import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Branch } from "@/features/branches/models/branch.model";
import { Table } from "@/features/tables/models/table.model";

import type { TableArea, TableData, TableStatus } from "@/features/tables/types/table.types";

type LeanTable = {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  tableNumber: string;
  name?: string;
  capacity: number;
  area: TableArea;
  description?: string;
  amenities?: string[];
  status: TableStatus;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function serializeTable(table: LeanTable): TableData {
  return {
    _id: table._id.toString(),
    branchId: table.branchId.toString(),
    tableNumber: table.tableNumber,
    name: table.name ?? "",
    capacity: table.capacity,
    area: table.area,
    description: table.description ?? "",
    amenities: table.amenities ?? [],
    status: table.status,
    isActive: table.isActive,
    createdAt: table.createdAt.toISOString(),
    updatedAt: table.updatedAt.toISOString(),
  };
}

/**
 * Mengambil seluruh meja aktif untuk halaman publik.
 * Meja dengan status maintenance tidak ditampilkan.
 */
export async function getPublicTablesByBranchSlug(branchSlug: string): Promise<TableData[]> {
  await connectToDatabase();

  const branch = await Branch.findOne({
    slug: branchSlug,
    isActive: true,
  })
    .select("_id")
    .lean()
    .exec();

  if (!branch) {
    return [];
  }

  const tables = await Table.find({
    branchId: branch._id,
    isActive: true,
    status: { $ne: "maintenance" },
  })
    .sort({ tableNumber: 1 })
    .lean()
    .exec();

  return tables.map((table) => serializeTable(table as LeanTable));
}

/**
 * Mengambil seluruh meja berdasarkan ID cabang.
 * Digunakan di server untuk halaman admin.
 *
 * Pastikan otorisasi cabang diperiksa oleh pemanggil
 * sebelum data ini ditampilkan kepada admin.
 */
export async function getAdminTablesByBranchId(branchId: string): Promise<TableData[]> {
  if (!Types.ObjectId.isValid(branchId)) {
    return [];
  }

  await connectToDatabase();

  const tables = await Table.find({
    branchId: new Types.ObjectId(branchId),
  })
    .sort({ tableNumber: 1 })
    .lean()
    .exec();

  return tables.map((table) => serializeTable(table as LeanTable));
}

/**
 * Mengambil satu meja untuk halaman publik.
 * Meja harus berasal dari cabang aktif, berstatus aktif,
 * dan tidak sedang maintenance.
 */
export async function getPublicTableByIdAndBranchSlug(
  branchSlug: string,
  tableId: string,
): Promise<TableData | null> {
  if (!Types.ObjectId.isValid(tableId)) {
    return null;
  }

  await connectToDatabase();

  const branch = await Branch.findOne({
    slug: branchSlug,
    isActive: true,
  })
    .select("_id")
    .lean()
    .exec();

  if (!branch) {
    return null;
  }

  const table = await Table.findOne({
    _id: new Types.ObjectId(tableId),
    branchId: branch._id,
    isActive: true,
    status: { $ne: "maintenance" },
  })
    .lean()
    .exec();

  if (!table) {
    return null;
  }

  return serializeTable(table as LeanTable);
}
