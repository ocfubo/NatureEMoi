"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { api } from "@/lib/api-client";
import { MODE_LABELS } from "@/lib/constants";
import type { StatutVoyage, VoyageListItem } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

const FILTERS: Array<{ value: StatutVoyage | "tous"; label: string }> = [
  { value: "tous", label: "Tous" },
  { value: "brouillon", label: "Brouillons" },
  { value: "en_cours", label: "En cours" },
  { value: "confirme", label: "Confirmés" },
];

export default function HomePage() {
  const [voyages, setVoyages] = useState<VoyageListItem[]>([]);
  const [filter, setFilter] = useState<StatutVoyage | "tous">("tous");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const q = filter === "tous" ? "" : `?statut=${filter}`;
        const data = await api<VoyageListItem[]>(`/api/voyages${q}`);
        if (!cancelled) setVoyages(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Erreur");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  return (
    <>
      <section className="page-hero">
        <h1>Mes voyages</h1>
        <p>
          Suivez les dossiers clients, du premier échange à la confirmation —
          mode automatique ou manuel.
        </p>
      </section>

      <div className="toolbar">
        <div className="filters" role="tablist" aria-label="Filtrer par statut">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={`filter-btn ${filter === f.value ? "active" : ""}`}
              onClick={() => startTransition(() => setFilter(f.value))}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Link href="/voyages/nouveau" className="btn btn-primary">
          Nouveau voyage
        </Link>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="hint">Chargement des dossiers…</p>
      ) : voyages.length === 0 ? (
        <div className="empty-state">
          <h2>Aucun voyage pour l’instant</h2>
          <p className="lede" style={{ margin: "0 auto 1.25rem" }}>
            Créez un dossier pour démarrer le questionnaire ou le formulaire
            manuel.
          </p>
          <Link href="/voyages/nouveau" className="btn btn-primary">
            Créer un voyage
          </Link>
        </div>
      ) : (
        <div className="voyage-list">
          {voyages.map((v, i) => (
            <Link
              key={v.id}
              href={`/voyages/${v.id}`}
              className="voyage-row"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div>
                <h2>{v.nomDossier}</h2>
                <div className="meta">
                  {v.client.prenom} {v.client.nom} · {MODE_LABELS[v.mode]}
                </div>
              </div>
              <div className="meta">
                {v.dateDebut && v.dateFin
                  ? `${v.dateDebut} → ${v.dateFin}`
                  : "Dates à définir"}
                {v.nbVilles > 0 ? ` · ${v.nbVilles} ville${v.nbVilles > 1 ? "s" : ""}` : ""}
              </div>
              <StatusBadge statut={v.statut} />
              <span className="meta">
                {v.budgetTotal != null
                  ? `${v.budgetTotal.toLocaleString("fr-FR")} €`
                  : "—"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
