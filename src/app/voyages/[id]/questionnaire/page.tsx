"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import {
  ACTIVITES_PREDEFINIES,
  VILLES_JAPON,
  dureeJours,
  nbVillesSuggere,
} from "@/lib/constants";
import { calculerEpargneMensuelle } from "@/lib/savings";
import type { TypeLogement, TypeVol } from "@/lib/types";

const STEPS = [
  "Dates",
  "Parcours",
  "Activités",
  "Logement",
  "Santé",
  "Transport",
  "Budget",
  "Visa & guide",
] as const;

type VilleDraft = { nomVille: string; nbJours: number };

export default function QuestionnairePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Step 1 — Dates
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  // Step 2 — Parcours
  const [villes, setVilles] = useState<VilleDraft[]>([]);

  // Step 3 — Activités
  const [activitesSel, setActivitesSel] = useState<string[]>([]);
  const [activiteLibre, setActiviteLibre] = useState("");

  // Step 4 — Logement
  const [typeLogement, setTypeLogement] = useState<TypeLogement>("hotel");

  // Step 5 — Santé
  const [consentement, setConsentement] = useState(false);
  const [allergies, setAllergies] = useState("");
  const [aliments, setAliments] = useState("");
  const [mobilite, setMobilite] = useState(false);
  const [poussette, setPoussette] = useState(false);
  const [aAnimal, setAAnimal] = useState(false);
  const [raceAnimal, setRaceAnimal] = useState("");
  const [vaccinsOk, setVaccinsOk] = useState(false);
  const [nomsVaccins, setNomsVaccins] = useState("");

  // Step 6 — Transport
  const [typeVol, setTypeVol] = useState<TypeVol>("direct");

  // Step 7 — Budget
  const [budgetTotal, setBudgetTotal] = useState("");
  const [dejaEpargne, setDejaEpargne] = useState("0");

  // Step 8 — Visa & guide
  const [souhaiteGuide, setSouhaiteGuide] = useState(false);
  const [typeVisa, setTypeVisa] = useState("");

  const jours = useMemo(() => {
    if (!dateDebut || !dateFin) return 0;
    return dureeJours(dateDebut, dateFin);
  }, [dateDebut, dateFin]);

  const nbSuggere = jours > 0 ? nbVillesSuggere(jours) : 0;

  const epargnePreview = useMemo(() => {
    const budget = Number(budgetTotal);
    if (!budget || !dateDebut) return null;
    return calculerEpargneMensuelle({
      budgetTotal: budget,
      montantDejaEpargne: Number(dejaEpargne) || 0,
      dateDepart: new Date(dateDebut),
    });
  }, [budgetTotal, dejaEpargne, dateDebut]);

  function toggleVille(nom: string) {
    setVilles((prev) => {
      const exists = prev.find((v) => v.nomVille === nom);
      if (exists) return prev.filter((v) => v.nomVille !== nom);
      if (prev.length >= nbSuggere && nbSuggere > 0) return prev;
      const remaining = Math.max(1, Math.floor(jours / (prev.length + 1)));
      return [...prev, { nomVille: nom, nbJours: remaining }];
    });
  }

  function toggleActivite(titre: string) {
    setActivitesSel((prev) =>
      prev.includes(titre) ? prev.filter((t) => t !== titre) : [...prev, titre]
    );
  }

  function canNext(): boolean {
    switch (step) {
      case 0:
        return Boolean(dateDebut && dateFin && dateFin >= dateDebut);
      case 1:
        return villes.length > 0;
      case 2:
        return activitesSel.length > 0 || activiteLibre.trim().length > 0;
      case 3:
        return Boolean(typeLogement);
      case 4:
        return consentement;
      case 5:
        return Boolean(typeVol);
      case 6:
        return Number(budgetTotal) > 0;
      case 7:
        return true;
      default:
        return false;
    }
  }

  async function persistStep(current: number) {
    if (current === 0) {
      await api(`/api/voyages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ dateDebut, dateFin, statut: "en_cours" }),
      });
    } else if (current === 1) {
      const totalJours = villes.reduce((s, v) => s + v.nbJours, 0) || jours;
      const etapes = villes.map((v, i) => ({
        nomVille: v.nomVille,
        ordre: i + 1,
        nbJours: v.nbJours || Math.max(1, Math.round(jours / villes.length)),
      }));
      // Ajuste si somme != durée
      if (etapes.length && totalJours !== jours && jours > 0) {
        etapes[etapes.length - 1].nbJours = Math.max(
          1,
          jours - etapes.slice(0, -1).reduce((s, e) => s + e.nbJours, 0)
        );
      }
      await api(`/api/voyages/${id}/villes`, {
        method: "POST",
        body: JSON.stringify({ etapes }),
      });
    } else if (current === 2) {
      const activites = [
        ...activitesSel.map((titre) => ({
          titre,
          origine: "predefinie" as const,
        })),
        ...(activiteLibre.trim()
          ? [
              {
                titre: activiteLibre.trim(),
                origine: "ajoutee_client" as const,
              },
            ]
          : []),
      ];
      await api(`/api/voyages/${id}/activites`, {
        method: "POST",
        body: JSON.stringify({ activites }),
      });
    } else if (current === 3) {
      await api(`/api/voyages/${id}/logement`, {
        method: "POST",
        body: JSON.stringify({ typeGlobal: typeLogement }),
      });
    } else if (current === 4) {
      await api(`/api/voyages/${id}/sante`, {
        method: "PATCH",
        body: JSON.stringify({
          consentementSante: consentement,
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
    } else if (current === 5) {
      await api(`/api/voyages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ typeVol }),
      });
    } else if (current === 6) {
      await api(`/api/voyages/${id}/budget`, {
        method: "PATCH",
        body: JSON.stringify({
          budgetTotal: Number(budgetTotal),
          montantDejaEpargne: Number(dejaEpargne) || 0,
          dateDebut,
        }),
      });
    } else if (current === 7) {
      await api(`/api/voyages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          visaGuide: {
            souhaiteGuide,
            typeVisaRecommande: typeVisa || null,
            statutAttributionGuide: souhaiteGuide ? "en_recherche" : "non_demande",
          },
          statut: "en_cours",
        }),
      });
    }
  }

  async function handleNext() {
    if (!canNext()) return;
    setSaving(true);
    setError(null);
    try {
      await persistStep(step);
      if (step === STEPS.length - 1) {
        router.push(`/voyages/${id}`);
        return;
      }
      setStep((s) => s + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="page-hero">
        <h1>Questionnaire voyage</h1>
        <p>Parcours guidé — une étape à la fois pour construire le dossier.</p>
      </section>

      <div className="stepper" aria-hidden>
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`step-dot ${i < step ? "done" : ""} ${i === step ? "current" : ""}`}
          />
        ))}
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="form-panel">
        <div className="step-header">
          <div className="step-count">
            Étape {step + 1} / {STEPS.length}
          </div>
          <h2>{STEPS[step]}</h2>
        </div>

        {step === 0 && (
          <div className="form-grid">
            <div className="field">
              <label htmlFor="debut">Date de départ</label>
              <input
                id="debut"
                type="date"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="fin">Date de retour</label>
              <input
                id="fin"
                type="date"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
              />
            </div>
            {jours > 0 && (
              <p className="hint full">
                Durée : {jours} jour{jours > 1 ? "s" : ""} — nous suggérerons{" "}
                {nbVillesSuggere(jours)} ville
                {nbVillesSuggere(jours) > 1 ? "s" : ""}.
              </p>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="stack">
            <p className="hint">
              Sélectionnez jusqu’à {nbSuggere || "—"} ville
              {(nbSuggere || 0) > 1 ? "s" : ""} selon la durée du séjour.
            </p>
            <div className="chip-grid">
              {VILLES_JAPON.map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`chip ${villes.some((x) => x.nomVille === v) ? "selected" : ""}`}
                  onClick={() => toggleVille(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            {villes.length > 0 && (
              <div className="form-grid">
                {villes.map((v, idx) => (
                  <div className="field" key={v.nomVille}>
                    <label htmlFor={`jours-${idx}`}>Jours à {v.nomVille}</label>
                    <input
                      id={`jours-${idx}`}
                      type="number"
                      min={1}
                      value={v.nbJours}
                      onChange={(e) => {
                        const n = Number(e.target.value) || 1;
                        setVilles((prev) =>
                          prev.map((x) =>
                            x.nomVille === v.nomVille ? { ...x, nbJours: n } : x
                          )
                        );
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <div className="chip-grid">
              {ACTIVITES_PREDEFINIES.map((a) => (
                <button
                  key={a}
                  type="button"
                  className={`chip ${activitesSel.includes(a) ? "selected" : ""}`}
                  onClick={() => toggleActivite(a)}
                >
                  {a}
                </button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="libre">Autre souhait (champ libre)</label>
              <input
                id="libre"
                value={activiteLibre}
                onChange={(e) => setActiviteLibre(e.target.value)}
                placeholder="Ex. atelier calligraphie à Kyoto"
              />
            </div>
          </div>
        )}

        {step === 3 && (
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
        )}

        {step === 4 && (
          <div className="stack">
            <label className="consent-box">
              <input
                type="checkbox"
                checked={consentement}
                onChange={(e) => setConsentement(e.target.checked)}
              />
              <span>
                Le client consent au traitement de ses données de santé
                (allergies, alimentation, mobilité, animaux). Ces informations
                sont chiffrées au repos.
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
                <label htmlFor="aliments">Aliments exclus</label>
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
                Animal de compagnie
              </button>
            </div>
            {aAnimal && (
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="race">Race / espèce</label>
                  <input
                    id="race"
                    value={raceAnimal}
                    onChange={(e) => setRaceAnimal(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="vaccins">Noms des vaccins</label>
                  <input
                    id="vaccins"
                    value={nomsVaccins}
                    onChange={(e) => setNomsVaccins(e.target.value)}
                  />
                </div>
                <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: "0.5rem" }}>
                  <input
                    type="checkbox"
                    checked={vaccinsOk}
                    onChange={(e) => setVaccinsOk(e.target.checked)}
                  />
                  Vaccins à jour
                </label>
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="chip-grid">
            <button
              type="button"
              className={`chip ${typeVol === "direct" ? "selected" : ""}`}
              onClick={() => setTypeVol("direct")}
            >
              Vol direct
            </button>
            <button
              type="button"
              className={`chip ${typeVol === "escale" ? "selected" : ""}`}
              onClick={() => setTypeVol("escale")}
            >
              Avec escale
            </button>
          </div>
        )}

        {step === 6 && (
          <div className="stack">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="budget">Budget total (€)</label>
                <input
                  id="budget"
                  type="number"
                  min={0}
                  value={budgetTotal}
                  onChange={(e) => setBudgetTotal(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="epargne">Déjà épargné (€)</label>
                <input
                  id="epargne"
                  type="number"
                  min={0}
                  value={dejaEpargne}
                  onChange={(e) => setDejaEpargne(e.target.value)}
                />
              </div>
            </div>
            {epargnePreview != null && (
              <div className="calc-result">
                Épargne mensuelle estimée
                <strong>
                  {epargnePreview.toLocaleString("fr-FR", {
                    style: "currency",
                    currency: "EUR",
                  })}
                </strong>
                <span className="hint">
                  Calcul : (budget − déjà épargné) / mois restants, arrêt 2 mois
                  avant le départ.
                </span>
              </div>
            )}
          </div>
        )}

        {step === 7 && (
          <div className="stack">
            <div className="chip-grid">
              <button
                type="button"
                className={`chip ${souhaiteGuide ? "selected" : ""}`}
                onClick={() => setSouhaiteGuide(true)}
              >
                Souhaite un guide sur place
              </button>
              <button
                type="button"
                className={`chip ${!souhaiteGuide ? "selected" : ""}`}
                onClick={() => setSouhaiteGuide(false)}
              >
                Sans guide
              </button>
            </div>
            <div className="field">
              <label htmlFor="visa">
                Type de visa recommandé (saisi par l’agence)
              </label>
              <input
                id="visa"
                value={typeVisa}
                onChange={(e) => setTypeVisa(e.target.value)}
                placeholder="Ex. exemption 90 jours / visa tourisme"
              />
              <span className="hint">
                Non automatisé en V1 — à compléter manuellement selon la
                nationalité et la durée.
              </span>
            </div>
          </div>
        )}

        <div className="step-actions">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={step === 0 || saving}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Précédent
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canNext() || saving}
            onClick={handleNext}
          >
            {saving
              ? "Enregistrement…"
              : step === STEPS.length - 1
                ? "Terminer"
                : "Suivant"}
          </button>
        </div>
      </div>
    </>
  );
}
