import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { serializeVoyage, VOYAGE_INCLUDE } from "@/lib/serialize";
import { calculerEpargneMensuelle } from "@/lib/savings";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const voyage = await prisma.voyage.findUnique({
      where: { id },
      include: VOYAGE_INCLUDE,
    });
    if (!voyage) {
      return NextResponse.json({ error: "Voyage introuvable" }, { status: 404 });
    }
    return NextResponse.json(serializeVoyage(voyage));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

const patchSchema = z.object({
  statut: z.enum(["brouillon", "en_cours", "confirme"]).optional(),
  dateDebut: z.string().optional().nullable(),
  dateFin: z.string().optional().nullable(),
  budgetTotal: z.number().optional().nullable(),
  montantDejaEpargne: z.number().optional().nullable(),
  typeVol: z.enum(["direct", "escale"]).optional().nullable(),
  consentementSante: z.boolean().optional(),
  nomDossier: z.string().optional(),
  visaGuide: z
    .object({
      typeVisaRecommande: z.string().optional().nullable(),
      souhaiteGuide: z.boolean().optional(),
      statutAttributionGuide: z
        .enum(["non_demande", "en_recherche", "attribue"])
        .optional(),
    })
    .optional(),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const body = patchSchema.parse(await req.json());

    const existing = await prisma.voyage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Voyage introuvable" }, { status: 404 });
    }

    const dateDebut = body.dateDebut !== undefined
      ? body.dateDebut
        ? new Date(body.dateDebut)
        : null
      : existing.dateDebut;
    const budgetTotal =
      body.budgetTotal !== undefined ? body.budgetTotal : existing.budgetTotal
        ? Number(existing.budgetTotal)
        : null;
    const montantDejaEpargne =
      body.montantDejaEpargne !== undefined
        ? body.montantDejaEpargne
        : existing.montantDejaEpargne
          ? Number(existing.montantDejaEpargne)
          : null;

    let epargneMensuelle = existing.epargneMensuelle
      ? Number(existing.epargneMensuelle)
      : null;
    if (budgetTotal != null && dateDebut) {
      epargneMensuelle = calculerEpargneMensuelle({
        budgetTotal,
        montantDejaEpargne,
        dateDepart: dateDebut,
      });
    }

    const { visaGuide, ...rest } = body;

    const voyage = await prisma.voyage.update({
      where: { id },
      data: {
        ...(rest.statut !== undefined && { statut: rest.statut }),
        ...(rest.dateDebut !== undefined && {
          dateDebut: rest.dateDebut ? new Date(rest.dateDebut) : null,
        }),
        ...(rest.dateFin !== undefined && {
          dateFin: rest.dateFin ? new Date(rest.dateFin) : null,
        }),
        ...(rest.budgetTotal !== undefined && { budgetTotal: rest.budgetTotal }),
        ...(rest.montantDejaEpargne !== undefined && {
          montantDejaEpargne: rest.montantDejaEpargne,
        }),
        ...(rest.typeVol !== undefined && { typeVol: rest.typeVol }),
        ...(rest.consentementSante !== undefined && {
          consentementSante: rest.consentementSante,
        }),
        ...(rest.nomDossier !== undefined && { nomDossier: rest.nomDossier }),
        epargneMensuelle,
        ...(visaGuide && {
          visaGuide: {
            upsert: {
              create: {
                typeVisaRecommande: visaGuide.typeVisaRecommande ?? null,
                souhaiteGuide: visaGuide.souhaiteGuide ?? false,
                statutAttributionGuide:
                  visaGuide.statutAttributionGuide ?? "non_demande",
              },
              update: {
                ...(visaGuide.typeVisaRecommande !== undefined && {
                  typeVisaRecommande: visaGuide.typeVisaRecommande,
                }),
                ...(visaGuide.souhaiteGuide !== undefined && {
                  souhaiteGuide: visaGuide.souhaiteGuide,
                }),
                ...(visaGuide.statutAttributionGuide !== undefined && {
                  statutAttributionGuide: visaGuide.statutAttributionGuide,
                }),
              },
            },
          },
        }),
      },
      include: VOYAGE_INCLUDE,
    });

    return NextResponse.json(serializeVoyage(voyage));
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
