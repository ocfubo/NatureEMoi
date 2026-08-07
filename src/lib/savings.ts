/**
 * Calcul de l'épargne mensuelle :
 * (budget_total - montant_deja_epargne) / nombre_de_mois_restants
 * en s'arrêtant 2 mois avant le départ.
 */
export function calculerEpargneMensuelle(params: {
  budgetTotal: number;
  montantDejaEpargne?: number | null;
  dateDepart: Date;
  dateReference?: Date;
}): number | null {
  const { budgetTotal, dateDepart } = params;
  const deja = params.montantDejaEpargne ?? 0;
  const ref = params.dateReference ?? new Date();

  const resteAEpargner = budgetTotal - deja;
  if (resteAEpargner <= 0) return 0;

  // Date cible d'épargne : 2 mois avant le départ
  const dateFinEpargne = new Date(dateDepart);
  dateFinEpargne.setMonth(dateFinEpargne.getMonth() - 2);

  if (dateFinEpargne <= ref) {
    // Plus assez de temps : tout le reste en une fois
    return Math.round(resteAEpargner * 100) / 100;
  }

  const months =
    (dateFinEpargne.getFullYear() - ref.getFullYear()) * 12 +
    (dateFinEpargne.getMonth() - ref.getMonth()) +
    (dateFinEpargne.getDate() >= ref.getDate() ? 0 : -1);

  const nbMois = Math.max(months, 1);
  return Math.round((resteAEpargner / nbMois) * 100) / 100;
}
