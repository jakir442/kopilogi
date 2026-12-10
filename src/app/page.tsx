import { Navbar } from "@/components/layout/navbar";
import { HomeScrollReset } from "@/components/layout/home-scroll-reset";
import { ScrollbarTheme } from "@/components/layout/scrollbar-theme";

import { HeroSection } from "@/features/home/components/hero-section";
import { MenuShowcaseSection } from "@/features/home/components/menu-showcase-section";
import { LocationsSection } from "@/features/home/components/locations-section";
import { HomeFooter } from "@/features/home/components/home-footer";

import { getPublicMenus } from "@/features/menu/queries/public-menu.queries";
import { getBranchBySlug } from "@/features/branches/lib/get-branch-by-slug";

export default async function HomePage() {
  const [menus, cikuray, waroeng, tasik] = await Promise.all([
    getPublicMenus(),
    getBranchBySlug("cabang-1"),
    getBranchBySlug("cabang-2"),
    getBranchBySlug("cabang-4"),
  ]);

  const openingHoursBySlug = {
    "cabang-1": cikuray?.isActive ? cikuray.openingHours : null,
    "cabang-2": waroeng?.isActive ? waroeng.openingHours : null,
    "cabang-4": tasik?.isActive ? tasik.openingHours : null,
  };

  return (
    <>
      <HomeScrollReset />
      <ScrollbarTheme theme="landing-theme" />

      <Navbar />

      <main>
        <HeroSection />

        <MenuShowcaseSection menus={menus} />

        <LocationsSection openingHoursBySlug={openingHoursBySlug} />
      </main>

      <HomeFooter />
    </>
  );
}
