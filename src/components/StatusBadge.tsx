import { STATUT_LABELS } from "@/lib/constants";
import type { StatutVoyage } from "@/lib/types";

export function StatusBadge({ statut }: { statut: StatutVoyage }) {
  return (
    <span className={`status-badge status-${statut}`}>
      {STATUT_LABELS[statut]}
    </span>
  );
}
