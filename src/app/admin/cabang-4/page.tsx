import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { signOut } from "@/auth";
import { CozyDashboard } from "@/components/admin/cabang-4/cozy-dashboard";
import type { BranchSettingsValues } from "@/components/admin/cabang-4/branch-settings";
import { getAdminBranchAccess } from "@/lib/auth/branch-access";
import { requireAdmin } from "@/lib/auth/authorization";
import { getMenus } from "@/features/menu/actions/menu.actions";
import { updateBranchSettings } from "@/features/branches/actions/branch-settings.actions";

export const metadata: Metadata = {
  title: "Cabang 4 | Admin Kopilogi",
  description: "Dashboard administrasi Kopilogi Cabang 4.",
};

async function handleSignOut() {
  "use server";

  await signOut({
    redirectTo: "/login",
  });
}

type Cabang4AdminPageProps = {
  searchParams: Promise<{
    tab?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function Cabang4AdminPage({ searchParams }: Cabang4AdminPageProps) {
  const session = await requireAdmin();

  const access = await getAdminBranchAccess("cabang-4");

  if (!access.branch) {
    redirect("/admin");
  }

  if (session.user.role !== "super_admin" && access.branch.slug !== "cabang-4") {
    redirect("/admin");
  }

  const params = await searchParams;
  const activeTab =
    params.tab === "menu" ? "menu" :
    params.tab === "customers" ? "customers" :
    params.tab === "content" ? "content" :
    params.tab === "settings" ? "settings" : "dashboard";

  const menuResult = await getMenus(String(access.branch._id));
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
    <CozyDashboard
      name={session.user.name ?? "Admin"}
      email={session.user.email ?? ""}
      branch={access.branch}
      menus={menus}
      onSignOut={handleSignOut}
      isSuperAdmin={session.user.role === "super_admin"}
      activeTab={activeTab}
      onSaveSettings={saveBranchSettings}
    />
  );
}