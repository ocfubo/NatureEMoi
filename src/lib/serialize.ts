import { Decimal } from "@prisma/client/runtime/library";
import { decrypt } from "./encryption";

export function decimalToNumber(value: Decimal | number | null | undefined): number | null {
  if (value == null) return null;
  if (typeof value === "number") return value;
  return Number(value.toString());
}

export function serializeVoyage(voyage: {
  id: string;
  clientId: string;
  nomDossier: string;
  mode: string;
  statut: string;
  dateDebut: Date | null;
  dateFin: Date | null;
  budgetTotal: Decimal | null;
  montantDejaEpargne: Decimal | null;
  epargneMensuelle: Decimal | null;
  typeVol: string | null;
  consentementSante: boolean;
  dateCreation: Date;
  client?: {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone: string | null;
  };
  voyageurs?: Array<{
    id: string;
    allergies: string | null;
    alimentsExclus: string | null;
    mobiliteReduite: boolean;
    poussette: boolean;
  }>;
  animaux?: Array<{
    id: string;
    race: string | null;
    vaccinsAJour: boolean | null;
    nomsVaccins: string | null;
  }>;
  villes?: Array<{
    id: string;
    nomVille: string;
    ordre: number;
    nbJours: number;
  }>;
  activites?: Array<{
    id: string;
    villeEtapeId: string | null;
    titre: string;
    origine: string;
  }>;
  logements?: Array<{
    id: string;
    villeEtapeId: string;
    type: string;
  }>;
  visaGuide?: {
    id: string;
    typeVisaRecommande: string | null;
    souhaiteGuide: boolean;
    statutAttributionGuide: string;
  } | null;
}) {
  return {
    id: voyage.id,
    clientId: voyage.clientId,
    nomDossier: voyage.nomDossier,
    mode: voyage.mode,
    statut: voyage.statut,
    dateDebut: voyage.dateDebut?.toISOString().slice(0, 10) ?? null,
    dateFin: voyage.dateFin?.toISOString().slice(0, 10) ?? null,
    budgetTotal: decimalToNumber(voyage.budgetTotal),
    montantDejaEpargne: decimalToNumber(voyage.montantDejaEpargne),
    epargneMensuelle: decimalToNumber(voyage.epargneMensuelle),
    typeVol: voyage.typeVol,
    consentementSante: voyage.consentementSante,
    dateCreation: voyage.dateCreation.toISOString(),
    client: voyage.client ?? undefined,
    voyageurs: voyage.voyageurs?.map((v) => ({
      id: v.id,
      allergies: decrypt(v.allergies),
      alimentsExclus: decrypt(v.alimentsExclus),
      mobiliteReduite: v.mobiliteReduite,
      poussette: v.poussette,
    })),
    animaux: voyage.animaux?.map((a) => ({
      id: a.id,
      race: a.race,
      vaccinsAJour: a.vaccinsAJour,
      nomsVaccins: decrypt(a.nomsVaccins),
    })),
    villes: voyage.villes
      ?.slice()
      .sort((a, b) => a.ordre - b.ordre)
      .map((v) => ({
        id: v.id,
        nomVille: v.nomVille,
        ordre: v.ordre,
        nbJours: v.nbJours,
      })),
    activites: voyage.activites?.map((a) => ({
      id: a.id,
      villeEtapeId: a.villeEtapeId,
      titre: a.titre,
      origine: a.origine,
    })),
    logements: voyage.logements?.map((l) => ({
      id: l.id,
      villeEtapeId: l.villeEtapeId,
      type: l.type,
    })),
    visaGuide: voyage.visaGuide
      ? {
          id: voyage.visaGuide.id,
          typeVisaRecommande: voyage.visaGuide.typeVisaRecommande,
          souhaiteGuide: voyage.visaGuide.souhaiteGuide,
          statutAttributionGuide: voyage.visaGuide.statutAttributionGuide,
        }
      : null,
  };
}

export const VOYAGE_INCLUDE = {
  client: true,
  voyageurs: true,
  animaux: true,
  villes: { orderBy: { ordre: "asc" as const } },
  activites: true,
  logements: true,
  visaGuide: true,
} as const;
