"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api-client";
import {
  LOGEMENT_LABELS,
  MODE_LABELS,
  STATUT_LABELS,
} from "@/lib/constants";
import type { StatutVoyage, VoyageDetail } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export default function FicheVoyagePage() {
  const { id } = useParams<{ id: string }>();
  const [voyage, setVoyage] = useState<VoyageDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [statut, setStatut] = useState<StatutVoyage>("brouillon");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [budgetTotal, setBudgetTotal] = useState("");
  const [dejaEpargne, setDejaEpargne] = useState("");
  const [typeVol, setTypeVol] = useState("");
  const [typeVisa, setTypeVisa] = useState("");
  const [souhaiteGuide, setSouhaiteGuide] = useState(false);
  const [statutGuide, setStatutGuide] = useState("non_demande");

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await api<VoyageDetail>(`/api/voyages/${id}`);
      setVoyage(data);
      setStatut(data.statut);
      setDateDebut(data.dateDebut || "");
      setDateFin(data.dateFin || "");
      setBudgetTotal(data.budgetTotal?.toString() || "");
      setDejaEpargne(data.montantDejaEpargne?.toString() || "0");
      setTypeVol(data.typeVol || "");
      setTypeVisa(data.visaGuide?.typeVisaRecommande || "");
      setSouhaiteGuide(data.visaGuide?.souhaiteGuide || false);
      setStatutGuide(data.visaGuide?.statutAttributionGuide || "non_demande");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await api<VoyageDetail>(`/api/voyages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          statut,
          dateDebut: dateDebut || null,
          dateFin: dateFin || null,
          budgetTotal: budgetTotal ? Number(budgetTotal) : null,
          montantDejaEpargne: dejaEpargne ? Number(dejaEpargne) : null,
          typeVol: typeVol || null,
          visaGuide: {
            typeVisaRecommande: typeVisa || null,
            souhaiteGuide,
            statutAttributionGuide: statutGuide,
          },
        }),
      });
      setVoyage(updated);
      setEditing(false);
      setSuccess("Dossier mis à jour.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  if (!voyage && !error) {
    return <p className="hint">Chargement de la fiche…</p>;
  }

  if (!voyage) {
    return <div className="error-banner">{error}</div>;
  }

  return (
    <>
      <section className="page-hero">
        <div className="toolbar" style={{ marginBottom: "0.75rem" }}>
          <div>
            <h1 style={{ marginBottom: "0.35rem" }}>{voyage.nomDossier}</h1>
            <p>
              {voyage.client.prenom} {voyage.client.nom} ·{" "}
              {MODE_LABELS[voyage.mode]} · <StatusBadge statut={voyage.statut} />
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {voyage.mode === "automatique" && (
              <Link
                href={`/voyages/${id}/questionnaire`}
                className="btn btn-secondary"
              >
                Reprendre le questionnaire
              </Link>
            )}
            {voyage.mode === "manuel" && (
              <Link href={`/voyages/${id}/manuel`} className="btn btn-secondary">
                Reprendre le formulaire
              </Link>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? "Annuler" : "Éditer"}
            </button>
          </div>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      {editing ? (
        <form onSubmit={handleSave} className="form-panel stack">
          <h2 className="section-title" style={{ fontSize: "1.4rem" }}>
            Modifier le dossier
          </h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="statut">Statut</label>
              <select
                id="statut"
                value={statut}
                onChange={(e) => setStatut(e.target.value as StatutVoyage)}
              >
                {Object.entries(STATUT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="typeVol">Transport</label>
              <select
                id="typeVol"
                value={typeVol}
                onChange={(e) => setTypeVol(e.target.value)}
              >
                <option value="">—</option>
                <option value="direct">Vol direct</option>
                <option value="escale">Escale</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="debut">Départ</label>
              <input
                id="debut"
                type="date"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="fin">Retour</label>
              <input
                id="fin"
                type="date"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="budget">Budget total (€)</label>
              <input
                id="budget"
                type="number"
                value={budgetTotal}
                onChange={(e) => setBudgetTotal(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="deja">Déjà épargné (€)</label>
              <input
                id="deja"
                type="number"
                value={dejaEpargne}
                onChange={(e) => setDejaEpargne(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="visa">Visa recommandé</label>
              <input
                id="visa"
                value={typeVisa}
                onChange={(e) => setTypeVisa(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="guideStatut">Attribution guide</label>
              <select
                id="guideStatut"
                value={statutGuide}
                onChange={(e) => setStatutGuide(e.target.value)}
              >
                <option value="non_demande">Non demandé</option>
                <option value="en_recherche">En recherche</option>
                <option value="attribue">Attribué</option>
              </select>
            </div>
          </div>
          <label
            className="field"
            style={{ flexDirection: "row", alignItems: "center", gap: "0.5rem" }}
          >
            <input
              type="checkbox"
              checked={souhaiteGuide}
              onChange={(e) => setSouhaiteGuide(e.target.checked)}
            />
            Souhaite un guide
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      ) : (
        <div className="detail-grid">
          <section className="detail-section">
            <h2>Client</h2>
            <dl className="kv">
              <dt>Nom</dt>
              <dd>
                {voyage.client.prenom} {voyage.client.nom}
              </dd>
              <dt>Email</dt>
              <dd>{voyage.client.email}</dd>
              <dt>Téléphone</dt>
              <dd>{voyage.client.telephone || "—"}</dd>
            </dl>
          </section>

          <section className="detail-section">
            <h2>Séjour</h2>
            <dl className="kv">
              <dt>Dates</dt>
              <dd>
                {voyage.dateDebut && voyage.dateFin
                  ? `${voyage.dateDebut} → ${voyage.dateFin}`
                  : "Non renseignées"}
              </dd>
              <dt>Transport</dt>
              <dd>
                {voyage.typeVol === "direct"
                  ? "Vol direct"
                  : voyage.typeVol === "escale"
                    ? "Escale"
                    : "—"}
              </dd>
              <dt>Budget</dt>
              <dd>
                {voyage.budgetTotal != null
                  ? `${voyage.budgetTotal.toLocaleString("fr-FR")} €`
                  : "—"}
              </dd>
              <dt>Déjà épargné</dt>
              <dd>
                {voyage.montantDejaEpargne != null
                  ? `${voyage.montantDejaEpargne.toLocaleString("fr-FR")} €`
                  : "—"}
              </dd>
              <dt>Épargne / mois</dt>
              <dd>
                {voyage.epargneMensuelle != null
                  ? `${voyage.epargneMensuelle.toLocaleString("fr-FR")} €`
                  : "—"}
              </dd>
            </dl>
          </section>

          <section className="detail-section">
            <h2>Parcours</h2>
            {voyage.villes.length === 0 ? (
              <p className="hint">Aucune ville renseignée.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {voyage.villes.map((v) => (
                  <li key={v.id}>
                    {v.ordre}. {v.nomVille} — {v.nbJours} j
                    {voyage.logements.find((l) => l.villeEtapeId === v.id)
                      ? ` · ${LOGEMENT_LABELS[voyage.logements.find((l) => l.villeEtapeId === v.id)!.type]}`
                      : ""}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="detail-section">
            <h2>Activités</h2>
            {voyage.activites.length === 0 ? (
              <p className="hint">Aucune activité.</p>
            ) : (
              <div className="chip-grid">
                {voyage.activites.map((a) => (
                  <span key={a.id} className="chip selected" style={{ cursor: "default" }}>
                    {a.titre}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="detail-section">
            <h2>Santé & contraintes</h2>
            {!voyage.consentementSante ? (
              <p className="hint">Pas de consentement enregistré.</p>
            ) : voyage.voyageurs.length === 0 ? (
              <p className="hint">Aucune contrainte renseignée.</p>
            ) : (
              voyage.voyageurs.map((v) => (
                <dl className="kv" key={v.id} style={{ marginBottom: "1rem" }}>
                  <dt>Allergies</dt>
                  <dd>{v.allergies || "—"}</dd>
                  <dt>Aliments exclus</dt>
                  <dd>{v.alimentsExclus || "—"}</dd>
                  <dt>Mobilité</dt>
                  <dd>{v.mobiliteReduite ? "Oui" : "Non"}</dd>
                  <dt>Poussette</dt>
                  <dd>{v.poussette ? "Oui" : "Non"}</dd>
                </dl>
              ))
            )}
            {voyage.animaux.length > 0 && (
              <>
                <h2 style={{ fontSize: "1.1rem", marginTop: "1rem" }}>Animaux</h2>
                {voyage.animaux.map((a) => (
                  <dl className="kv" key={a.id}>
                    <dt>Race</dt>
                    <dd>{a.race || "—"}</dd>
                    <dt>Vaccins</dt>
                    <dd>
                      {a.vaccinsAJour ? "À jour" : "Non"}
                      {a.nomsVaccins ? ` (${a.nomsVaccins})` : ""}
                    </dd>
                  </dl>
                ))}
              </>
            )}
          </section>

          <section className="detail-section">
            <h2>Visa & guide</h2>
            <dl className="kv">
              <dt>Visa</dt>
              <dd>{voyage.visaGuide?.typeVisaRecommande || "À définir"}</dd>
              <dt>Guide</dt>
              <dd>
                {voyage.visaGuide?.souhaiteGuide ? "Souhaité" : "Non"}
                {voyage.visaGuide
                  ? ` · ${voyage.visaGuide.statutAttributionGuide.replace("_", " ")}`
                  : ""}
              </dd>
            </dl>
          </section>
        </div>
      )}
    </>
  );
}
