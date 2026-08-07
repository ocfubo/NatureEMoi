import { prisma } from "./prisma";

/** Génère un nom de dossier unique : Nom-MVJ-YYYY, +1/+2 si doublon */
export async function genererNomDossier(nomClient: Stringish): Promise<string> {
  const year = new Date().getFullYear();
  const base = sanitize(String(nomClient));
  const prefix = `${base}-MVJ-${year}`;

  const existing = await prisma.voyage.findMany({
    where: { nomDossier: { startsWith: prefix } },
    select: { nomDossier: true },
  });

  if (existing.length === 0) return prefix;

  const names = new Set(existing.map((v) => v.nomDossier));
  if (!names.has(prefix)) return prefix;

  let n = 1;
  while (names.has(`${prefix}+${n}`)) n += 1;
  return `${prefix}+${n}`;
}

type Stringish = string;

function sanitize(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .replace(/^./, (c) => c.toUpperCase())
    .slice(0, 24) || "Client";
}
