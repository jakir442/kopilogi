"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { Branch } from "@/features/branches/models/branch.model";
import { getAdminBranchAccess } from "@/lib/auth/branch-access";
import { connectToDatabase } from "@/lib/mongodb";

import {
  branchSettingsSchema,
  type BranchSettingsInput,
} from "../schemas/branch-settings.schema";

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
    const session = await auth();

    if (!session?.user) {
      return { success: false, message: "Anda harus login terlebih dahulu." };
    }

    if (session.user.role !== "admin" && session.user.role !== "super_admin") {
      return { success: false, message: "Anda tidak memiliki akses." };
    }

    const access = await getAdminBranchAccess(input.slug);

    if (!access.branch) {
      return { success: false, message: "Data cabang tidak ditemukan." };
    }

    const validation = branchSettingsSchema.safeParse(input);

    if (!validation.success) {
      console.log(
        "[SETTINGS] validasi Zod GAGAL:",
        JSON.stringify(validation.error.flatten().fieldErrors),
      );

      return {
        success: false,
        message: "Data pengaturan cabang tidak valid.",
        errors: validation.error.flatten().fieldErrors as Record<
          string,
          string[]
        >,
      };
    }

    const { phone, googleMapsUrl, weeklyOpeningHours, partnerships } =
      validation.data;

    await connectToDatabase();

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
      { new: true, runValidators: true },
    )
      .select(
        "_id name slug address phone googleMapsUrl weeklyOpeningHours partnerships",
      )
      .lean()
      .exec();

    if (!updatedBranch) {
      return {
        success: false,
        message: "Cabang tidak ditemukan atau gagal diperbarui.",
      };
    }

    // Halaman admin
    revalidatePath(`/admin/${input.slug}`);
    revalidatePath(`/admin/${input.slug}/settings`);

    // Semua halaman publik (home, halaman cabang, dst.)
    revalidatePath("/", "layout");

    return {
      success: true,
      message: "Pengaturan cabang berhasil diperbarui.",
    };
  } catch (error: unknown) {
    console.error("updateBranchSettings error:", error);

    return {
      success: false,
      message: "Gagal memperbarui pengaturan cabang. Silakan coba lagi.",
    };
  }
}