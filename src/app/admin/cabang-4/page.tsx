import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { signOut } from "@/auth";
import { CozyDashboard } from "@/components/admin/cabang-4/cozy-dashboard";
import type { BranchSettingsValues } from "@/components/admin/cabang-4/branch-settings";

import { getAdminBranchAccess } from "@/lib/auth/branch-access";
import { requireAdmin } from "@/lib/auth/authorization";
import { getMenus } from "@/features/menu/actions/menu.actions";
import { updateBranchSettings } from "@/features/branches/actions/branch-settings.actions";
import { getAdminTablesByBranchId } from "@/features/tables/queries/table.queries";

export const metadata: Metadata = {
  title: "Cabang 4 | Admin Kopilogi",
  description:
    "Dashboard administrasi Kopilogi Tasik untuk mengelola menu, pelanggan, konten website, dan pengaturan cabang.",
};

export const dynamic = "force-dynamic";

type AdminTab = "dashboard" | "menu" | "customers" | "content" | "tables" | "settings";

type Cabang4AdminPageProps = {
  searchParams: Promise<{
    tab?: string;
  }>;
};

function resolveActiveTab(tab?: string): AdminTab {
  switch (tab) {
    case "menu":
    case "customers":
    case "content":
    case "tables":
    case "settings":
      return tab;

    default:
      return "dashboard";
  }
}

async function handleSignOut() {
  "use server";

  await signOut({
    redirectTo: "/login",
  });
}

export default async function Cabang4AdminPage({ searchParams }: Cabang4AdminPageProps) {
  // Pastikan pengguna sudah memiliki sesi dan hak akses admin.
  const session = await requireAdmin();

  // Ambil cabang yang dapat diakses oleh administrator.
  const access = await getAdminBranchAccess("cabang-4");

  // Jika cabang tidak ditemukan atau tidak dapat diakses,
  // arahkan pengguna kembali ke halaman admin.
  if (!access.branch) {
    redirect("/admin");
  }

  // Super admin dapat mengakses pengelolaan cabang.
  // Admin biasa hanya dapat mengakses cabang yang sesuai.
  if (session.user.role !== "super_admin" && access.branch.slug !== "cabang-4") {
    redirect("/admin");
  }

  // Tentukan tab aktif berdasarkan query parameter URL.
  const params = await searchParams;
  const activeTab = resolveActiveTab(params.tab);

  // Mengambil data menu dan meja secara bersamaan.
  const [menuResult, tables] = await Promise.all([
    getMenus(String(access.branch._id)),
    getAdminTablesByBranchId(String(access.branch._id)),
  ]);

  const menus = menuResult.success ? (menuResult.data ?? []) : [];

  // Simpan slug cabang agar dapat digunakan oleh Server Action.
  const branchSlug = access.branch.slug;

  async function saveBranchSettings(values: BranchSettingsValues) {
    "use server";

    return updateBranchSettings({
      slug: branchSlug,
      ...values,
    });
  }

  return (
    <CozyDashboard
      name={session.user.name ?? "Admin"}
      email={session.user.email ?? ""}
      branch={access.branch}
      menus={menus}
      tables={tables}
      onSignOut={handleSignOut}
      isSuperAdmin={session.user.role === "super_admin"}
      activeTab={activeTab}
      onSaveSettings={saveBranchSettings}
    />
  );
}
