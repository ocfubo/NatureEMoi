import type { Metadata } from "next";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Mon Voyage Japon — Agence voyages sur mesure",
  description:
    "Plateforme agence pour créer et gérer des voyages sur mesure au Japon.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${display.variable} ${body.variable} antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
