export type StatutVoyage = "brouillon" | "en_cours" | "confirme";
export type ModeVoyage = "manuel" | "automatique";
export type TypeLogement = "hotel" | "ryokan" | "auberge_jeunesse" | "autre";
export type TypeVol = "direct" | "escale";

export interface Client {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
}

export interface VilleEtape {
  id: string;
  nomVille: string;
  ordre: number;
  nbJours: number;
}

export interface Activite {
  id: string;
  villeEtapeId: string | null;
  titre: string;
  origine: "predefinie" | "ajoutee_client";
}

export interface Logement {
  id: string;
  villeEtapeId: string;
  type: TypeLogement;
}

export interface Voyageur {
  id: string;
  allergies: string | null;
  alimentsExclus: string | null;
  mobiliteReduite: boolean;
  poussette: boolean;
}

export interface Animal {
  id: string;
  race: string | null;
  vaccinsAJour: boolean | null;
  nomsVaccins: string | null;
}

export interface VisaGuide {
  id: string;
  typeVisaRecommande: string | null;
  souhaiteGuide: boolean;
  statutAttributionGuide: "non_demande" | "en_recherche" | "attribue";
}

export interface VoyageListItem {
  id: string;
  nomDossier: string;
  mode: ModeVoyage;
  statut: StatutVoyage;
  dateDebut: string | null;
  dateFin: string | null;
  budgetTotal: number | null;
  epargneMensuelle: number | null;
  dateCreation: string;
  client: Client;
  nbVilles: number;
}

export interface VoyageDetail {
  id: string;
  clientId: string;
  nomDossier: string;
  mode: ModeVoyage;
  statut: StatutVoyage;
  dateDebut: string | null;
  dateFin: string | null;
  budgetTotal: number | null;
  montantDejaEpargne: number | null;
  epargneMensuelle: number | null;
  typeVol: TypeVol | null;
  consentementSante: boolean;
  dateCreation: string;
  client: Client;
  voyageurs: Voyageur[];
  animaux: Animal[];
  villes: VilleEtape[];
  activites: Activite[];
  logements: Logement[];
  visaGuide: VisaGuide | null;
}
