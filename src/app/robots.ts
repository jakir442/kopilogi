import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/", "/login"],
    },
    sitemap: "https://kopilogi-kita.vercel.app/sitemap.xml",
  };
}
