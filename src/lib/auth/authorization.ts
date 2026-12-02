import { auth } from "@/auth";
import { redirect } from "next/navigation";

export type AppRole = "customer" | "admin" | "super_admin";

type RequireRoleOptions = {
  roles: AppRole[];
};

type RequireBranchAccessOptions = {
  branchId: string;
};

export async function requireRole({ roles }: RequireRoleOptions) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!roles.includes(session.user.role)) {
    redirect("/akses-ditolak");
  }

  return session;
}

export async function requireAdmin() {
  return requireRole({
    roles: ["admin", "super_admin"],
  });
}

export async function requireSuperAdmin() {
  return requireRole({
    roles: ["super_admin"],
  });
}

/**
 * Memastikan admin hanya mengakses cabang yang menjadi tanggung jawabnya.
 * Super admin dapat mengakses semua cabang.
 *
 * branchId yang diterima harus berasal dari data cabang tepercaya
 * di server, bukan dari input bebas pengguna.
 */
export async function requireBranchAccess({ branchId }: RequireBranchAccessOptions) {
  const session = await requireAdmin();

  if (session.user.role === "super_admin") {
    return session;
  }

  const userBranchId = session.user.branchId;

  if (!userBranchId || userBranchId !== branchId) {
    redirect("/akses-ditolak");
  }

  return session;
}
