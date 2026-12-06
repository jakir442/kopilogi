import { notFound } from "next/navigation";

import { getBranchBySlug } from "@/features/branches/lib/get-branch-by-slug";
import { BranchLandingPage } from "@/features/branches/components/branch-landing-page";
import { getPublicMenus } from "@/features/menu/queries/public-menu.queries";
import { getPublicBranchContents } from "@/features/content/queries/content.queries";
import { getPublicTablesByBranchSlug } from "@/features/tables/queries/table.queries";

export default async function Cabang2Page() {
  const [branch, menus, contents, tables] = await Promise.all([
    getBranchBySlug("cabang-2"),
    getPublicMenus(),
    getPublicBranchContents("cabang-2"),
    getPublicTablesByBranchSlug("cabang-2"),
  ]);

  if (!branch || !branch.isActive) {
    notFound();
  }

  return <BranchLandingPage branch={branch} menus={menus} contents={contents} tables={tables} />;
}
