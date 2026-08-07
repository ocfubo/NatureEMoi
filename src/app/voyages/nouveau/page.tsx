"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import type { ModeVoyage, VoyageDetail } from "@/lib/types";

export default function NouveauVoyagePage() {
  const router = useRouter();
  const [mode, setMode] = useState<ModeVoyage | null>(null);
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!mode) {
      setError("Choisissez un mode de création.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const voyage = await api<VoyageDetail>("/api/voyages", {
        method: "POST",
        body: JSON.stringify({
          mode,
          client: { nom, prenom, email, telephone: telephone || null },
        }),
      });
      if (mode === "automatique") {
        router.push(`/voyages/${voyage.id}/questionnaire`);
      } else {
        router.push(`/voyages/${voyage.id}/manuel`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
      setLoading(false);
    }
  }

  return (
    <>
      <section className="page-hero">
        <h1>Nouveau voyage</h1>
        <p>
          Identifiez le client, puis choisissez comment collecter le projet de
          voyage.
        </p>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleCreate} className="stack">
        <div className="form-panel">
          <h2 className="section-title" style={{ fontSize: "1.5rem" }}>
            Client
          </h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="prenom">Prénom</label>
              <input
                id="prenom"
                required
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="nom">Nom</label>
              <input
                id="nom"
                required
                value={nom}
                onChange={(e) => setNom(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="telephone">Téléphone</label>
              <input
                id="telephone"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="section-title" style={{ fontSize: "1.5rem" }}>
            Mode de création
          </h2>
          <div className="mode-grid" role="radiogroup" aria-label="Mode de création">
            <button
              type="button"
              role="radio"
              aria-checked={mode === "automatique"}
              className={`mode-choice ${mode === "automatique" ? "selected" : ""}`}
              onClick={() => setMode("automatique")}
            >
              <span className="mode-choice-title">Mode automatique</span>
              <span className="mode-choice-desc">
                Questionnaire guidé en 8 étapes : dates, parcours, activités,
                logement, santé, transport, budget, visa & guide.
              </span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mode === "manuel"}
              className={`mode-choice ${mode === "manuel" ? "selected" : ""}`}
              onClick={() => setMode("manuel")}
            >
              <span className="mode-choice-title">Mode manuel</span>
              <span className="mode-choice-desc">
                Le client présente son projet librement — mêmes données, formulé
                comme un brief de voyage.
              </span>
            </button>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !mode}
          >
            {loading ? "Création…" : "Continuer"}
          </button>
        </div>
      </form>
    </>
  );
}
