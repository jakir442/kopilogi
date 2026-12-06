import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { signOut } from "@/auth";

import { HeritageDashboard } from "@/components/admin/cabang-2/heritage-dashboard";
import type { BranchSettingsValues } from "@/components/admin/cabang-2/branch-settings";

import { requireAdmin } from "@/lib/auth/authorization";
import { getAdminBranchAccess } from "@/lib/auth/branch-access";

import { getMenus } from "@/features/menu/actions/menu.actions";
import { getAdminTablesByBranchId } from "@/features/tables/queries/table.queries";
import { updateBranchSettings } from "@/features/branches/actions/branch-settings.actions";

export const metadata: Metadata = {
  title: "Cabang 2 | Admin Kopilogi",
  description: "Dashboard, menu, pelanggan, pengaturan meja, dan konten website Kopilogi Cabang 2.",
};

export const dynamic = "force-dynamic";

async function handleSignOut() {
  "use server";

  await signOut({
    redirectTo: "/login",
  });
}

type Cabang2AdminPageProps = {
  searchParams: Promise<{
    tab?: string;
  }>;
};

export default async function Cabang2AdminPage({ searchParams }: Cabang2AdminPageProps) {
  // Memastikan pengguna memiliki akses administrator.
  const session = await requireAdmin();

  // Mengambil akses pengguna untuk Cabang 2.
  const access = await getAdminBranchAccess("cabang-2");

  if (!access.branch) {
    redirect("/admin");
  }

  // Membatasi akses admin biasa ke cabangnya sendiri.
  if (session.user.role !== "super_admin" && access.branch.slug !== "cabang-2") {
    redirect("/admin");
  }

  // Menentukan tab berdasarkan query parameter URL.
  const params = await searchParams;

  const activeTab =
    params.tab === "menu"
      ? "menu"
      : params.tab === "tables"
        ? "tables"
        : params.tab === "customers"
          ? "customers"
          : params.tab === "content"
            ? "content"
            : params.tab === "settings"
              ? "settings"
              : "dashboard";

  // Mengambil data menu dan meja secara bersamaan.
  const [menuResult, tables] = await Promise.all([
    getMenus(String(access.branch._id)),
    getAdminTablesByBranchId(String(access.branch._id)),
  ]);

  const menus = menuResult.success ? (menuResult.data ?? []) : [];

  const branchSlug = access.branch.slug;

  // Server Action untuk menyimpan pengaturan cabang.
  async function saveBranchSettings(values: BranchSettingsValues) {
    "use server";

    return updateBranchSettings({
      slug: branchSlug,
      ...values,
    });
  }

  return (
    <HeritageDashboard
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
