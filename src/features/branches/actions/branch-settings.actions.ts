"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { Branch } from "@/features/branches/models/branch.model";
import { getAdminBranchAccess } from "@/lib/auth/branch-access";
import { connectToDatabase } from "@/lib/mongodb";

import { branchSettingsSchema, type BranchSettingsInput } from "../schemas/branch-settings.schema";

export type BranchSettingsResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

type UpdateBranchSettingsInput = BranchSettingsInput & {
  slug: string;
};

export async function updateBranchSettings(
  input: UpdateBranchSettingsInput,
): Promise<BranchSettingsResult> {
  try {
    // 1. Periksa autentikasi pengguna.
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        message: "Anda harus login terlebih dahulu.",
      };
    }

    // 2. Pastikan pengguna memiliki hak akses admin.
    if (session.user.role !== "admin" && session.user.role !== "super_admin") {
      return {
        success: false,
        message: "Anda tidak memiliki akses.",
      };
    }

    // 3. Pastikan pengguna memiliki akses ke cabang yang dituju.
    const access = await getAdminBranchAccess(input.slug);

    if (!access.branch) {
      return {
        success: false,
        message: "Data cabang tidak ditemukan.",
      };
    }

    // 4. Validasi seluruh data pengaturan.
    const validation = branchSettingsSchema.safeParse(input);

    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;

      console.error("[SETTINGS] Validasi Zod gagal:", JSON.stringify(fieldErrors, null, 2));

      return {
        success: false,
        message: "Data pengaturan cabang tidak valid.",
        errors: fieldErrors as Record<string, string[]>,
      };
    }

    const { phone, googleMapsUrl, weeklyOpeningHours, partnerships } = validation.data;

    // 5. Hubungkan aplikasi ke MongoDB.
    await connectToDatabase();

    // 6. Perbarui pengaturan cabang di MongoDB.
    const updatedBranch = await Branch.findByIdAndUpdate(
      access.branch._id,
      {
        $set: {
          phone: phone || null,
          googleMapsUrl: googleMapsUrl || null,
          weeklyOpeningHours,
          partnerships,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .select("_id name slug address phone googleMapsUrl weeklyOpeningHours partnerships")
      .lean()
      .exec();

    // 7. Periksa apakah pembaruan berhasil.
    if (!updatedBranch) {
      console.error("[SETTINGS] Cabang tidak ditemukan setelah proses update.");

      return {
        success: false,
        message: "Cabang tidak ditemukan atau gagal diperbarui.",
      };
    }

    console.log(
      "[SETTINGS] Jadwal setelah update MongoDB:",
      JSON.stringify(updatedBranch.weeklyOpeningHours, null, 2),
    );

    // 9. Perbarui cache halaman admin.
    revalidatePath(`/admin/${input.slug}`);
    revalidatePath(`/admin/${input.slug}/settings`);

    // 10. Perbarui cache halaman publik.
    revalidatePath("/", "layout");

    // 11. Kembalikan hasil pembaruan.
    return {
      success: true,
      message: "Pengaturan cabang berhasil diperbarui.",
    };
  } catch (error: unknown) {
    console.error("[SETTINGS] Gagal memperbarui pengaturan cabang:", error);

    return {
      success: false,
      message: "Gagal memperbarui pengaturan cabang. Silakan coba lagi.",
    };
  }
}
