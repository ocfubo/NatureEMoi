"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div className="app-shell">
      <div className="atmosphere" aria-hidden />
      <header className="site-header">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden>
            雅
          </span>
          <span className="brand-text">
            <span className="brand-name">Mon Voyage Japon</span>
            <span className="brand-sub">Agence voyages sur mesure</span>
          </span>
        </Link>
        <nav className="site-nav">
          <Link href="/" className={isHome ? "active" : ""}>
            Mes voyages
          </Link>
          <Link
            href="/voyages/nouveau"
            className={pathname?.startsWith("/voyages/nouveau") ? "active" : ""}
          >
            Nouveau dossier
          </Link>
        </nav>
      </header>
      <main className="site-main">{children}</main>
    </div>
  );
}
