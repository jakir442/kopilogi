import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Script from "next/script";
import { Toaster } from "sonner";
import { SessionProvider } from "next-auth/react";

import { TutorialVideo } from "@/components/layout/tutorial-video";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://kopilogi-kita.vercel.app"),

  title: {
    default: "Kopilogi — Menu, Kopi & Lokasi Cabang Garut & Tasikmalaya",
    template: "%s | Kopilogi",
  },

  description:
    "Lihat menu lengkap, harga, alamat, dan jam buka Kopilogi Cikuray Garut, Waroeng Kopilogi Garut, dan Kopilogi Tasikmalaya.",

  keywords: [
    "kopilogi",
    "kopi logi",
    "kopilogi garut",
    "kopilogi cikuray",
    "waroeng kopilogi",
    "waroeng kopilogi garut",
    "kopilogi tasik",
    "kopilogi tasikmalaya",
    "menu kopilogi tasik",
    "menu kopilogi garut",
    "coffee shop garut",
    "coffee shop tasikmalaya",
    "cafe garut",
    "cafe tasikmalaya",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    siteName: "Kopilogi",
    title: "Kopilogi — Menu, Kopi & Lokasi Cabang Garut & Tasikmalaya",
    description:
      "Lihat menu lengkap, harga, alamat, dan jam buka Kopilogi Cikuray Garut, Waroeng Kopilogi Garut, dan Kopilogi Tasikmalaya.",
    type: "website",
    locale: "id_ID",
    url: "https://kopilogi-kita.vercel.app",
  },

  twitter: {
    card: "summary_large_image",
    title: "Kopilogi — Menu, Kopi & Lokasi Cabang Garut & Tasikmalaya",
    description:
      "Menu lengkap, harga, dan lokasi Kopilogi Cikuray, Waroeng Kopilogi Garut, serta Kopilogi Tasikmalaya.",
  },

  verification: {
    google: "L84BRxhPhd1yH63MSQ9ulTUNomYpjkKG9py_L8sI-5s",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://kopilogi-kita.vercel.app/#organization",
      name: "Kopilogi",
      url: "https://kopilogi-kita.vercel.app",
    },
    {
      "@type": "CafeOrCoffeeShop",
      name: "Kopilogi Cikuray Garut",
      url: "https://kopilogi-kita.vercel.app",
      parentOrganization: {
        "@id": "https://kopilogi-kita.vercel.app/#organization",
      },
      servesCuisine: ["Coffee", "Indonesian", "Cafe"],
      address: {
        "@type": "PostalAddress",
        streetAddress: "Jl. Cikuray No. 42, Regol",
        addressLocality: "Garut Kota",
        addressRegion: "Jawa Barat",
        postalCode: "44114",
        addressCountry: "ID",
      },
    },
    {
      "@type": "CafeOrCoffeeShop",
      name: "Waroeng Kopilogi Garut",
      url: "https://kopilogi-kita.vercel.app",
      parentOrganization: {
        "@id": "https://kopilogi-kita.vercel.app/#organization",
      },
      servesCuisine: ["Coffee", "Indonesian", "Cafe"],
      address: {
        "@type": "PostalAddress",
        streetAddress: "Jl. Guntur No.14, Paminggir",
        addressLocality: "Garut Kota",
        addressRegion: "Jawa Barat",
        postalCode: "44118",
        addressCountry: "ID",
      },
    },
    {
      "@type": "CafeOrCoffeeShop",
      name: "Kopilogi Tasikmalaya",
      url: "https://kopilogi-kita.vercel.app",
      parentOrganization: {
        "@id": "https://kopilogi-kita.vercel.app/#organization",
      },
      servesCuisine: ["Coffee", "Indonesian", "Cafe"],
      address: {
        "@type": "PostalAddress",
        streetAddress: "Jl. Dr. Sukarjo No. 46, Tawangsari",
        addressLocality: "Tasikmalaya",
        addressRegion: "Jawa Barat",
        postalCode: "46112",
        addressCountry: "ID",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {children}

        <SessionProvider>
          <TutorialVideo />
        </SessionProvider>

        <Toaster position="top-right" richColors />

        <Script
          src="https://viora-ai-widget.vercel.app/widget.js"
          data-organization-id="org_3KmbuL0dIPDwicuCTLkR290MzDr"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
