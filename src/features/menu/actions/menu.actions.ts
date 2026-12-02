"use server";

import { Types } from "mongoose";
import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { Branch } from "@/features/branches/models/branch.model";
import { User } from "@/features/users/models/user.model";
import { connectToDatabase } from "@/lib/mongodb";

import {
  createMenuSchema,
  updateMenuSchema,
  deleteMenuSchema,
  type CreateMenuInput,
  type UpdateMenuInput,
  type DeleteMenuInput,
} from "../schemas/menu.schema";

import type { MenuDocument } from "../types";

import {
  createMenu as createMenuRepository,
  deleteMenuByIdAndBranch,
  findMenuByIdAndBranch,
  findMenuBySlug,
  findMenusByBranch,
  updateMenuByIdAndBranch,
} from "../repositories/menu.repository";

export type MenuActionResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export type GetMenusResult = {
  success: boolean;
  message: string;
  data?: MenuDocument[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Memastikan cabang valid dan aktif.
 *
 * Semua operasi CRUD menu harus melewati pengecekan ini.
 */
async function ensureActiveBranch(branchId: string) {
  if (!Types.ObjectId.isValid(branchId)) {
    return {
      success: false as const,
      message: "ID cabang tidak valid.",
    };
  }

  const branch = await Branch.findById(branchId).select("_id name slug isActive").lean().exec();

  if (!branch) {
    return {
      success: false as const,
      message: "Cabang tidak ditemukan.",
    };
  }

  if (!branch.isActive) {
    return {
      success: false as const,
      message: "Cabang belum aktif. Aktivasi cabang diperlukan sebelum menu dapat dikelola.",
    };
  }

  return {
    success: true as const,
    branch,
  };
}

/**
 * Menentukan cabang yang boleh dikelola pengguna.
 *
 * Admin:
 * - Role dan branchId diperiksa langsung dari database.
 * - Hanya dapat mengelola cabang yang ditugaskan kepadanya.
 * - branchId dari client tidak digunakan sebagai penentu akses.
 *
 * Super Admin:
 * - Role diperiksa langsung dari database.
 * - Wajib menentukan cabang yang ingin dikelola.
 */
async function getAuthorizedBranchId(requestedBranchId?: string) {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false as const,
      message: "Sesi login tidak ditemukan.",
    };
  }

  const userId = session.user.id;

  if (!userId || !Types.ObjectId.isValid(userId)) {
    return {
      success: false as const,
      message: "Identitas pengguna tidak valid.",
    };
  }

  // Gunakan role dan penempatan cabang terbaru dari database.
  const user = await User.findById(userId).select("role branchId").lean().exec();

  if (!user) {
    return {
      success: false as const,
      message: "Data pengguna tidak ditemukan.",
    };
  }

  if (user.role !== "admin" && user.role !== "super_admin") {
    return {
      success: false as const,
      message: "Kamu tidak memiliki akses untuk mengelola menu.",
    };
  }

  /**
   * Admin selalu menggunakan branchId dari database.
   * Nilai branchId yang dikirim client diabaikan.
   */
  if (user.role === "admin") {
    if (!user.branchId) {
      return {
        success: false as const,
        message: "Akun admin belum memiliki cabang.",
      };
    }

    return {
      success: true as const,
      branchId: user.branchId.toString(),
      role: user.role,
    };
  }

  /**
   * Super Admin dapat memilih cabang yang ingin dikelola.
   */
  if (!requestedBranchId) {
    return {
      success: false as const,
      message: "Cabang tujuan wajib dipilih oleh Super Admin.",
    };
  }

  if (!Types.ObjectId.isValid(requestedBranchId)) {
    return {
      success: false as const,
      message: "ID cabang tidak valid.",
    };
  }

  return {
    success: true as const,
    branchId: requestedBranchId,
    role: user.role,
  };
}

/**
 * Memperbarui cache halaman yang berkaitan dengan menu.
 */
async function revalidateMenuPaths(branchId: string) {
  const branch = await Branch.findById(branchId).select("slug").lean().exec();

  if (branch?.slug) {
    revalidatePath(`/admin/${branch.slug}/menu`);
    revalidatePath(`/admin/${branch.slug}`);
  }

  revalidatePath("/menu");
}

/**
 * GET MENUS
 */
export async function getMenus(branchId?: string): Promise<GetMenusResult> {
  try {
    await connectToDatabase();

    const authorization = await getAuthorizedBranchId(branchId);

    if (!authorization.success) {
      return {
        success: false,
        message: authorization.message,
        data: [],
      };
    }

    const activeBranch = await ensureActiveBranch(authorization.branchId);

    if (!activeBranch.success) {
      return {
        success: false,
        message: activeBranch.message,
        data: [],
      };
    }

    const menus = await findMenusByBranch(authorization.branchId);

    // Pastikan data aman diserialisasi ke Client Component.
    const data = JSON.parse(JSON.stringify(menus)) as MenuDocument[];

    return {
      success: true,
      message: "Data menu berhasil dimuat.",
      data,
    };
  } catch (error) {
    console.error("[getMenus]", error);

    return {
      success: false,
      message: "Gagal memuat data menu.",
      data: [],
    };
  }
}

/**
 * CREATE MENU
 */
export async function createMenu(input: CreateMenuInput): Promise<MenuActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        message: "Sesi login tidak ditemukan.",
      };
    }

    const validation = createMenuSchema.safeParse(input);

    if (!validation.success) {
      return {
        success: false,
        message: "Data menu tidak valid.",
        errors: validation.error.flatten().fieldErrors,
      };
    }

    const {
      name,
      description,
      category,
      price,
      image,
      isAvailable,
      featured,
      priceVerified,
      branchId: requestedBranchId,
    } = validation.data;

    await connectToDatabase();

    const authorization = await getAuthorizedBranchId(requestedBranchId);

    if (!authorization.success) {
      return {
        success: false,
        message: authorization.message,
      };
    }

    const activeBranch = await ensureActiveBranch(authorization.branchId);

    if (!activeBranch.success) {
      return {
        success: false,
        message: activeBranch.message,
      };
    }

    const slug = slugify(name);

    if (!slug) {
      return {
        success: false,
        message: "Nama menu tidak dapat dijadikan slug yang valid.",
      };
    }

    const existingMenu = await findMenuBySlug(authorization.branchId, slug);

    if (existingMenu) {
      return {
        success: false,
        message: "Menu dengan nama tersebut sudah tersedia di cabang ini.",
      };
    }

    await createMenuRepository({
      name,
      slug,
      description,
      category,
      price,
      image,
      isAvailable,
      featured,
      priceVerified,
      branchId: authorization.branchId,
    });

    await revalidateMenuPaths(authorization.branchId);

    return {
      success: true,
      message: "Menu berhasil ditambahkan.",
    };
  } catch (error) {
    console.error("[createMenu]", error);

    return {
      success: false,
      message: "Gagal menambahkan menu.",
    };
  }
}

/**
 * UPDATE MENU
 */
export async function updateMenu(input: UpdateMenuInput): Promise<MenuActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        message: "Sesi login tidak ditemukan.",
      };
    }

    const validation = updateMenuSchema.safeParse(input);

    if (!validation.success) {
      return {
        success: false,
        message: "Data menu tidak valid.",
        errors: validation.error.flatten().fieldErrors,
      };
    }

    const {
      id,
      name,
      description,
      category,
      price,
      image,
      isAvailable,
      featured,
      priceVerified,
      branchId: requestedBranchId,
    } = validation.data;

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        message: "ID menu tidak valid.",
      };
    }

    await connectToDatabase();

    const authorization = await getAuthorizedBranchId(requestedBranchId);

    if (!authorization.success) {
      return {
        success: false,
        message: authorization.message,
      };
    }

    const activeBranch = await ensureActiveBranch(authorization.branchId);

    if (!activeBranch.success) {
      return {
        success: false,
        message: activeBranch.message,
      };
    }

    // Pastikan menu dimiliki cabang yang sedang dikelola.
    const existingMenu = await findMenuByIdAndBranch(id, authorization.branchId);

    if (!existingMenu) {
      return {
        success: false,
        message: "Menu tidak ditemukan pada cabang tersebut.",
      };
    }

    const slug = slugify(name);

    if (!slug) {
      return {
        success: false,
        message: "Nama menu tidak dapat dijadikan slug yang valid.",
      };
    }

    const duplicateMenu = await findMenuBySlug(authorization.branchId, slug);

    if (duplicateMenu && String(duplicateMenu._id) !== String(id)) {
      return {
        success: false,
        message: "Menu dengan nama tersebut sudah tersedia di cabang ini.",
      };
    }

    const updatedMenu = await updateMenuByIdAndBranch(id, authorization.branchId, {
      name,
      slug,
      description,
      category,
      price,
      image,
      isAvailable,
      featured,
      priceVerified,
    });

    if (!updatedMenu) {
      return {
        success: false,
        message: "Menu gagal diperbarui.",
      };
    }

    await revalidateMenuPaths(authorization.branchId);

    return {
      success: true,
      message: "Menu berhasil diperbarui.",
    };
  } catch (error) {
    console.error("[updateMenu]", error);

    return {
      success: false,
      message: "Gagal memperbarui menu.",
    };
  }
}

/**
 * DELETE MENU
 */
export async function deleteMenu(input: DeleteMenuInput): Promise<MenuActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        message: "Sesi login tidak ditemukan.",
      };
    }

    const validation = deleteMenuSchema.safeParse(input);

    if (!validation.success) {
      return {
        success: false,
        message: "Data penghapusan menu tidak valid.",
        errors: validation.error.flatten().fieldErrors,
      };
    }

    const { id, branchId: requestedBranchId } = validation.data;

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        message: "ID menu tidak valid.",
      };
    }

    await connectToDatabase();

    const authorization = await getAuthorizedBranchId(requestedBranchId);

    if (!authorization.success) {
      return {
        success: false,
        message: authorization.message,
      };
    }

    const activeBranch = await ensureActiveBranch(authorization.branchId);

    if (!activeBranch.success) {
      return {
        success: false,
        message: activeBranch.message,
      };
    }

    // Pastikan menu dimiliki cabang yang sedang dikelola.
    const existingMenu = await findMenuByIdAndBranch(id, authorization.branchId);

    if (!existingMenu) {
      return {
        success: false,
        message: "Menu tidak ditemukan pada cabang tersebut.",
      };
    }

    const deletedMenu = await deleteMenuByIdAndBranch(id, authorization.branchId);

    if (!deletedMenu) {
      return {
        success: false,
        message: "Menu gagal dihapus.",
      };
    }

    await revalidateMenuPaths(authorization.branchId);

    return {
      success: true,
      message: `Menu "${existingMenu.name}" berhasil dihapus.`,
    };
  } catch (error) {
    console.error("[deleteMenu]", error);

    return {
      success: false,
      message: "Gagal menghapus menu.",
    };
  }
}
