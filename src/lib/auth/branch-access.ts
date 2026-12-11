import { Types } from "mongoose";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";

import { Branch } from "@/features/branches/models/branch.model";
import { User } from "@/features/users/models/user.model";
import { connectToDatabase } from "@/lib/mongodb";

import type {
  BranchConcept,
  BranchDocument,
  BranchPartnership,
  WeeklyOpeningHours,
} from "@/features/branches/types";

import type { AppRole } from "./authorization";

export type AdminBranchAccess = {
  role: AppRole;
  isSuperAdmin: boolean;
  branch: BranchDocument | null;
  concept: BranchConcept | null;
};

type BranchExtras = {
  openingTime?: string | null;
  closingTime?: string | null;
  weeklyOpeningHours?: WeeklyOpeningHours | null;
  partnerships?: BranchPartnership[] | null;
};

function readBranchExtras(branch: BranchExtras) {
  return {
    openingTime: branch.openingTime ?? undefined,
    closingTime: branch.closingTime ?? undefined,
    weeklyOpeningHours: branch.weeklyOpeningHours ?? undefined,
    partnerships: (branch.partnerships ?? []).map((partnership) => ({
      name: partnership.name,
      url: partnership.url || undefined,
    })),
  };
}

export async function getAdminBranchAccess(requestedSlug?: string): Promise<AdminBranchAccess> {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;

  if (!userId || !Types.ObjectId.isValid(userId)) {
    redirect("/login");
  }

  await connectToDatabase();

  // Periksa role dan penempatan cabang terbaru dari database.
  const user = await User.findById(userId).select("role branchId").lean().exec();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin" && user.role !== "super_admin") {
    redirect("/akses-ditolak");
  }

  const role: AppRole = user.role;

  /**
   * SUPER ADMIN
   *
   * Super Admin tidak wajib memiliki branchId.
   * Cabang nonaktif tetap dapat dibuka untuk pengelolaan.
   */
  if (role === "super_admin") {
    if (!requestedSlug) {
      return {
        role,
        isSuperAdmin: true,
        branch: null,
        concept: null,
      };
    }

    const branch = await Branch.findOne({
      slug: requestedSlug,
    })
      .lean()
      .exec();

    if (!branch) {
      notFound();
    }

    const branchData: BranchDocument = {
      _id: branch._id.toString(),
      name: branch.name,
      slug: branch.slug,
      concept: branch.concept,
      address: branch.address,
      phone: branch.phone ?? undefined,
      googleMapsUrl: branch.googleMapsUrl ?? undefined,
      openingHours: branch.openingHours ?? undefined,
      ...readBranchExtras(branch),
      image: branch.image ?? undefined,
      isActive: branch.isActive,
      createdAt: new Date(branch.createdAt),
      updatedAt: new Date(branch.updatedAt),
    };

    return {
      role,
      isSuperAdmin: true,
      branch: branchData,
      concept: branch.concept,
    };
  }

  /**
   * ADMIN
   *
   * Admin hanya dapat mengakses cabang yang ditugaskan
   * kepadanya dan cabang tersebut harus aktif.
   */
  if (!user.branchId) {
    redirect("/akses-ditolak");
  }

  const branchId = user.branchId.toString();

  if (!Types.ObjectId.isValid(branchId)) {
    redirect("/akses-ditolak");
  }

  const branch = await Branch.findOne({
    _id: branchId,
    isActive: true,
  })
    .lean()
    .exec();

  if (!branch) {
    redirect("/akses-ditolak");
  }

  if (requestedSlug && branch.slug !== requestedSlug) {
    redirect("/akses-ditolak");
  }

  const branchData: BranchDocument = {
    _id: branch._id.toString(),
    name: branch.name,
    slug: branch.slug,
    concept: branch.concept,
    address: branch.address,
    phone: branch.phone ?? undefined,
    googleMapsUrl: branch.googleMapsUrl ?? undefined,
    openingHours: branch.openingHours ?? undefined,
    ...readBranchExtras(branch),
    image: branch.image ?? undefined,
    isActive: branch.isActive,
    createdAt: new Date(branch.createdAt),
    updatedAt: new Date(branch.updatedAt),
  };

  return {
    role,
    isSuperAdmin: false,
    branch: branchData,
    concept: branch.concept,
  };
}
