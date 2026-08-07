import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { genererNomDossier } from "@/lib/dossier";
import { serializeVoyage, VOYAGE_INCLUDE } from "@/lib/serialize";

const createSchema = z.object({
  clientId: z.string().uuid().optional(),
  client: z
    .object({
      nom: z.string().min(1),
      prenom: z.string().min(1),
      email: z.string().email(),
      telephone: z.string().optional().nullable(),
    })
    .optional(),
  mode: z.enum(["manuel", "automatique"]),
  nomDossier: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const statut = req.nextUrl.searchParams.get("statut");
    const voyages = await prisma.voyage.findMany({
      where: statut
        ? { statut: statut as "brouillon" | "en_cours" | "confirme" }
        : undefined,
      include: {
        client: true,
        villes: { orderBy: { ordre: "asc" } },
      },
      orderBy: { dateCreation: "desc" },
    });

    return NextResponse.json(
      voyages.map((v) => ({
        id: v.id,
        nomDossier: v.nomDossier,
        mode: v.mode,
        statut: v.statut,
        dateDebut: v.dateDebut?.toISOString().slice(0, 10) ?? null,
        dateFin: v.dateFin?.toISOString().slice(0, 10) ?? null,
        budgetTotal: v.budgetTotal ? Number(v.budgetTotal) : null,
        epargneMensuelle: v.epargneMensuelle ? Number(v.epargneMensuelle) : null,
        dateCreation: v.dateCreation.toISOString(),
        client: v.client,
        nbVilles: v.villes.length,
      }))
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = createSchema.parse(body);

    let clientId = data.clientId;
    let nomPourDossier = "Client";

    if (clientId) {
      const existing = await prisma.client.findUnique({ where: { id: clientId } });
      if (!existing) {
        return NextResponse.json({ error: "Client introuvable" }, { status: 404 });
      }
      nomPourDossier = existing.nom;
    } else if (data.client) {
      const client = await prisma.client.create({ data: data.client });
      clientId = client.id;
      nomPourDossier = client.nom;
    } else {
      return NextResponse.json(
        { error: "clientId ou client requis" },
        { status: 400 }
      );
    }

    const nomDossier = data.nomDossier || (await genererNomDossier(nomPourDossier));

    const voyage = await prisma.voyage.create({
      data: {
        clientId: clientId!,
        nomDossier,
        mode: data.mode,
        statut: "brouillon",
        visaGuide: { create: {} },
      },
      include: VOYAGE_INCLUDE,
    });

    return NextResponse.json(serializeVoyage(voyage), { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
