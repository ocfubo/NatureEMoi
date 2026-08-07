/** Villes japonaises proposées selon la durée du séjour */
export const VILLES_JAPON = [
  "Tokyo",
  "Kyoto",
  "Osaka",
  "Hiroshima",
  "Nara",
  "Hakone",
  "Nikko",
  "Kanazawa",
  "Takayama",
  "Sapporo",
  "Fukuoka",
  "Nagasaki",
  "Nagoya",
  "Kamakura",
  "Okinawa",
] as const;

export const ACTIVITES_PREDEFINIES = [
  "Temples & sanctuaires",
  "Gastronomie",
  "Onsen / bains thermaux",
  "Shopping",
  "Nature & randonnée",
  "Culture pop (anime, manga)",
  "Artisanat traditionnel",
  "Cerisiers / momiji",
  "Vie nocturne",
  "Photographie",
  "Jardin zen",
  "Castles & histoire",
] as const;

/** Nombre de villes suggéré selon la durée en jours */
export function nbVillesSuggere(nbJours: number): number {
  if (nbJours <= 5) return 1;
  if (nbJours <= 9) return 2;
  if (nbJours <= 14) return 3;
  if (nbJours <= 21) return 4;
  return 5;
}

export function dureeJours(debut: Date | string, fin: Date | string): number {
  const d1 = new Date(debut);
  const d2 = new Date(fin);
  const ms = d2.getTime() - d1.getTime();
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)) + 1);
}

export const STATUT_LABELS: Record<string, string> = {
  brouillon: "Brouillon",
  en_cours: "En cours",
  confirme: "Confirmé",
};

export const MODE_LABELS: Record<string, string> = {
  automatique: "Automatique",
  manuel: "Manuel",
};

export const LOGEMENT_LABELS: Record<string, string> = {
  hotel: "Hôtel",
  ryokan: "Ryokan",
  auberge_jeunesse: "Auberge de jeunesse",
  autre: "Autre",
};
