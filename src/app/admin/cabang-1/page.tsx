import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";

import { requireAdmin } from "@/lib/auth/authorization";
import { getAdminBranchAccess } from "@/lib/auth/branch-access";
import { FuturisticDashboard } from "@/components/admin/cabang-1/futuristic-dashboard";
import type { BranchSettingsValues } from "@/components/admin/cabang-1/branch-settings";
import { getMenus } from "@/features/menu/actions/menu.actions";
import { updateBranchSettings } from "@/features/branches/actions/branch-settings.actions";
import { getAdminTablesByBranchId } from "@/features/tables/queries/table.queries";

export const metadata: Metadata = {
  title: "Cabang 1 | Admin Kopilogi",
  description: "Dashboard, menu, pelanggan, pengaturan meja, dan konten website Kopilogi Cabang 1.",
};

export const dynamic = "force-dynamic";

async function handleSignOut() {
  "use server";

  await signOut({
    redirectTo: "/login",
  });
}

type Cabang1AdminPageProps = {
  searchParams: Promise<{
    tab?: string;
  }>;
};

export default async function Cabang1AdminPage({ searchParams }: Cabang1AdminPageProps) {
  const session = await requireAdmin();
  const access = await getAdminBranchAccess("cabang-1");

  if (!access.branch) {
    redirect("/admin");
  }

  if (session.user.role !== "super_admin" && access.branch.slug !== "cabang-1") {
    redirect("/admin");
  }

  const params = await searchParams;

  const activeTab =
    params.tab === "menu"
      ? "menu"
      : params.tab === "customers"
        ? "customers"
        : params.tab === "content"
          ? "content"
          : params.tab === "settings"
            ? "settings"
            : params.tab === "tables"
              ? "tables"
              : "dashboard";

  const [menuResult, tables] = await Promise.all([
    getMenus(String(access.branch._id)),
    getAdminTablesByBranchId(String(access.branch._id)),
  ]);

  const menus = menuResult.success ? (menuResult.data ?? []) : [];

  const branchSlug = access.branch.slug;

  async function saveBranchSettings(values: BranchSettingsValues) {
    "use server";

    return updateBranchSettings({
      slug: branchSlug,
      ...values,
    });
  }

  return (
    <FuturisticDashboard
      name={session.user.name ?? "Admin"}
      email={session.user.email ?? ""}
      branch={access.branch}
      menus={menus}
      tables={tables}
      branchSlug={branchSlug}
      onSignOut={handleSignOut}
      isSuperAdmin={session.user.role === "super_admin"}
      activeTab={activeTab}
      onSaveSettings={saveBranchSettings}
    />
  );
}
