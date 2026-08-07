import { calculerEpargneMensuelle } from "../src/lib/savings";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

// 12 mois avant départ → 10 mois d'épargne (arrêt à -2 mois)
{
  const ref = new Date("2026-01-01");
  const depart = new Date("2027-01-01");
  const result = calculerEpargneMensuelle({
    budgetTotal: 10000,
    montantDejaEpargne: 0,
    dateDepart: depart,
    dateReference: ref,
  });
  assert(result === 1000, `attendu 1000, reçu ${result}`);
}

// Déjà épargné
{
  const ref = new Date("2026-01-01");
  const depart = new Date("2027-01-01");
  const result = calculerEpargneMensuelle({
    budgetTotal: 10000,
    montantDejaEpargne: 2000,
    dateDepart: depart,
    dateReference: ref,
  });
  assert(result === 800, `attendu 800, reçu ${result}`);
}

// Trop proche du départ → tout le reste
{
  const ref = new Date("2026-11-15");
  const depart = new Date("2027-01-01");
  const result = calculerEpargneMensuelle({
    budgetTotal: 5000,
    montantDejaEpargne: 1000,
    dateDepart: depart,
    dateReference: ref,
  });
  assert(result === 4000, `attendu 4000, reçu ${result}`);
}

console.log("savings.test.ts OK");
