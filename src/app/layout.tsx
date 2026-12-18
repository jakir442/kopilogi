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
    default: "Kopilogi — Coffee, Food & Good Moments",
    template: "%s",
  },

  description:
    "Jelajahi Kopilogi, tempat untuk menikmati kopi, makanan, dan pengalaman bersama dalam suasana modern.",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    siteName: "Kopilogi",
    title: "Kopilogi — Coffee, Food & Good Moments",
    description:
      "Jelajahi Kopilogi, tempat untuk menikmati kopi, makanan, dan pengalaman bersama dalam suasana modern.",
    type: "website",
    url: "https://kopilogi-kita.vercel.app",
  },

  verification: {
    google: "L84BRxhPhd1yH63MSQ9ulTUNomYpjkKG9py_L8sI-5s",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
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
