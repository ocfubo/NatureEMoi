"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import {
  ACTIVITES_PREDEFINIES,
  VILLES_JAPON,
} from "@/lib/constants";
import { calculerEpargneMensuelle } from "@/lib/savings";
import type { TypeLogement, TypeVol } from "@/lib/types";

export default function ManuelPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [villesSel, setVillesSel] = useState<string[]>([]);
  const [activitesSel, setActivitesSel] = useState<string[]>([]);
  const [activiteLibre, setActiviteLibre] = useState("");
  const [typeLogement, setTypeLogement] = useState<TypeLogement>("hotel");
  const [consentement, setConsentement] = useState(false);
  const [allergies, setAllergies] = useState("");
  const [aliments, setAliments] = useState("");
  const [mobilite, setMobilite] = useState(false);
  const [poussette, setPoussette] = useState(false);
  const [aAnimal, setAAnimal] = useState(false);
  const [raceAnimal, setRaceAnimal] = useState("");
  const [vaccinsOk, setVaccinsOk] = useState(false);
  const [nomsVaccins, setNomsVaccins] = useState("");
  const [typeVol, setTypeVol] = useState<TypeVol>("direct");
  const [budgetTotal, setBudgetTotal] = useState("");
  const [dejaEpargne, setDejaEpargne] = useState("0");
  const [souhaiteGuide, setSouhaiteGuide] = useState(false);
  const [typeVisa, setTypeVisa] = useState("");
  const [presentation, setPresentation] = useState("");

  const epargnePreview = useMemo(() => {
    const budget = Number(budgetTotal);
    if (!budget || !dateDebut) return null;
    return calculerEpargneMensuelle({
      budgetTotal: budget,
      montantDejaEpargne: Number(dejaEpargne) || 0,
      dateDepart: new Date(dateDebut),
    });
  }, [budgetTotal, dejaEpargne, dateDebut]);

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consentement) {
      setError("Le consentement est requis pour les informations santé.");
      return;
    }
    if (!dateDebut || !dateFin || !Number(budgetTotal)) {
      setError("Dates et budget sont requis.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api(`/api/voyages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          dateDebut,
          dateFin,
          typeVol,
          statut: "en_cours",
          visaGuide: {
            souhaiteGuide,
            typeVisaRecommande: typeVisa || null,
            statutAttributionGuide: souhaiteGuide ? "en_recherche" : "non_demande",
          },
        }),
      });

      if (villesSel.length) {
        const etapes = villesSel.map((nomVille, i) => ({
          nomVille,
          ordre: i + 1,
          nbJours: 1,
        }));
        await api(`/api/voyages/${id}/villes`, {
          method: "POST",
          body: JSON.stringify({ etapes }),
        });
        await api(`/api/voyages/${id}/logement`, {
          method: "POST",
          body: JSON.stringify({ typeGlobal: typeLogement }),
        });
      }

      const activites = [
        ...activitesSel.map((titre) => ({ titre, origine: "predefinie" as const })),
        ...(activiteLibre.trim()
          ? [{ titre: activiteLibre.trim(), origine: "ajoutee_client" as const }]
          : []),
        ...(presentation.trim()
          ? [
              {
                titre: `Projet : ${presentation.trim().slice(0, 200)}`,
                origine: "ajoutee_client" as const,
              },
            ]
          : []),
      ];
      if (activites.length) {
        await api(`/api/voyages/${id}/activites`, {
          method: "POST",
          body: JSON.stringify({ activites }),
        });
      }

      await api(`/api/voyages/${id}/sante`, {
        method: "PATCH",
        body: JSON.stringify({
          consentementSante: true,
          voyageurs: [
            {
              allergies: allergies || null,
              alimentsExclus: aliments || null,
              mobiliteReduite: mobilite,
              poussette,
            },
          ],
          animaux: aAnimal
            ? [
                {
                  race: raceAnimal || null,
                  vaccinsAJour: vaccinsOk,
                  nomsVaccins: nomsVaccins || null,
                },
              ]
            : [],
        }),
      });

      await api(`/api/voyages/${id}/budget`, {
        method: "PATCH",
        body: JSON.stringify({
          budgetTotal: Number(budgetTotal),
          montantDejaEpargne: Number(dejaEpargne) || 0,
          dateDebut,
        }),
      });

      router.push(`/voyages/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
      setSaving(false);
    }
  }

  return (
    <>
      <section className="page-hero">
        <h1>Présentez-nous votre projet</h1>
        <p>
          Décrivez le voyage comme vous l’imaginez. Nous structurons les
          informations pour construire votre dossier.
        </p>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="stack">
        <div className="form-panel stack">
          <h2 className="section-title" style={{ fontSize: "1.4rem" }}>
            Votre vision du séjour
          </h2>
          <div className="field">
            <label htmlFor="presentation">En quelques mots</label>
            <textarea
              id="presentation"
              rows={4}
              value={presentation}
              onChange={(e) => setPresentation(e.target.value)}
              placeholder="Ambiance, rythme, envies particulières…"
            />
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="debut">Départ</label>
              <input
                id="debut"
                type="date"
                required
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="fin">Retour</label>
              <input
                id="fin"
                type="date"
                required
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
              />
            </div>
          </div>

          <div>
            <p className="hint" style={{ marginBottom: "0.5rem" }}>
              Villes qui vous attirent
            </p>
            <div className="chip-grid">
              {VILLES_JAPON.map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`chip ${villesSel.includes(v) ? "selected" : ""}`}
                  onClick={() => toggle(villesSel, v, setVillesSel)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="hint" style={{ marginBottom: "0.5rem" }}>
              Expériences souhaitées
            </p>
            <div className="chip-grid">
              {ACTIVITES_PREDEFINIES.map((a) => (
                <button
                  key={a}
                  type="button"
                  className={`chip ${activitesSel.includes(a) ? "selected" : ""}`}
                  onClick={() => toggle(activitesSel, a, setActivitesSel)}
                >
                  {a}
                </button>
              ))}
            </div>
            <div className="field" style={{ marginTop: "0.75rem" }}>
              <label htmlFor="libre">Autre idée</label>
              <input
                id="libre"
                value={activiteLibre}
                onChange={(e) => setActiviteLibre(e.target.value)}
              />
            </div>
          </div>

          <div>
            <p className="hint" style={{ marginBottom: "0.5rem" }}>
              Style d’hébergement
            </p>
            <div className="chip-grid">
              {(
                [
                  ["hotel", "Hôtel"],
                  ["ryokan", "Ryokan"],
                  ["auberge_jeunesse", "Auberge de jeunesse"],
                  ["autre", "Autre"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`chip ${typeLogement === value ? "selected" : ""}`}
                  onClick={() => setTypeLogement(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="hint" style={{ marginBottom: "0.5rem" }}>
              Vol
            </p>
            <div className="chip-grid">
              <button
                type="button"
                className={`chip ${typeVol === "direct" ? "selected" : ""}`}
                onClick={() => setTypeVol("direct")}
              >
                Direct
              </button>
              <button
                type="button"
                className={`chip ${typeVol === "escale" ? "selected" : ""}`}
                onClick={() => setTypeVol("escale")}
              >
                Escale
              </button>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="budget">Budget cible (€)</label>
              <input
                id="budget"
                type="number"
                required
                min={1}
                value={budgetTotal}
                onChange={(e) => setBudgetTotal(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="deja">Déjà mis de côté (€)</label>
              <input
                id="deja"
                type="number"
                min={0}
                value={dejaEpargne}
                onChange={(e) => setDejaEpargne(e.target.value)}
              />
            </div>
          </div>
          {epargnePreview != null && (
            <div className="calc-result">
              Mensualité d’épargne estimée
              <strong>
                {epargnePreview.toLocaleString("fr-FR", {
                  style: "currency",
                  currency: "EUR",
                })}
              </strong>
            </div>
          )}

          <label className="consent-box">
            <input
              type="checkbox"
              checked={consentement}
              onChange={(e) => setConsentement(e.target.checked)}
            />
            <span>
              J’accepte que mes informations de santé / contraintes
              (allergies, alimentation, mobilité, animaux) soient enregistrées
              de façon chiffrée pour préparer le séjour.
            </span>
          </label>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="allergies">Allergies</label>
              <textarea
                id="allergies"
                rows={2}
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                disabled={!consentement}
              />
            </div>
            <div className="field">
              <label htmlFor="aliments">Alimentation</label>
              <textarea
                id="aliments"
                rows={2}
                value={aliments}
                onChange={(e) => setAliments(e.target.value)}
                disabled={!consentement}
              />
            </div>
          </div>

          <div className="chip-grid">
            <button
              type="button"
              className={`chip ${mobilite ? "selected" : ""}`}
              disabled={!consentement}
              onClick={() => setMobilite((v) => !v)}
            >
              Mobilité réduite
            </button>
            <button
              type="button"
              className={`chip ${poussette ? "selected" : ""}`}
              disabled={!consentement}
              onClick={() => setPoussette((v) => !v)}
            >
              Poussette
            </button>
            <button
              type="button"
              className={`chip ${aAnimal ? "selected" : ""}`}
              disabled={!consentement}
              onClick={() => setAAnimal((v) => !v)}
            >
              Voyage avec animal
            </button>
            <button
              type="button"
              className={`chip ${souhaiteGuide ? "selected" : ""}`}
              onClick={() => setSouhaiteGuide((v) => !v)}
            >
              Guide sur place
            </button>
          </div>

          {aAnimal && (
            <div className="form-grid">
              <div className="field">
                <label htmlFor="race">Animal</label>
                <input
                  id="race"
                  value={raceAnimal}
                  onChange={(e) => setRaceAnimal(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="vaccins">Vaccins</label>
                <input
                  id="vaccins"
                  value={nomsVaccins}
                  onChange={(e) => setNomsVaccins(e.target.value)}
                />
              </div>
              <label
                className="field"
                style={{ flexDirection: "row", alignItems: "center", gap: "0.5rem" }}
              >
                <input
                  type="checkbox"
                  checked={vaccinsOk}
                  onChange={(e) => setVaccinsOk(e.target.checked)}
                />
                Vaccins à jour
              </label>
            </div>
          )}

          <div className="field">
            <label htmlFor="visa">Note visa (agence)</label>
            <input
              id="visa"
              value={typeVisa}
              onChange={(e) => setTypeVisa(e.target.value)}
              placeholder="Type de visa recommandé"
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer le projet"}
          </button>
        </div>
      </form>
    </>
  );
}
