import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculerEpargneMensuelle } from "@/lib/savings";
import { serializeVoyage, VOYAGE_INCLUDE } from "@/lib/serialize";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  budgetTotal: z.number().positive(),
  montantDejaEpargne: z.number().min(0).optional().nullable(),
  dateDebut: z.string().optional(),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const voyage = await prisma.voyage.findUnique({ where: { id } });
    if (!voyage) {
      return NextResponse.json({ error: "Voyage introuvable" }, { status: 404 });
    }

    const body = schema.parse(await req.json());
    const dateDebut = body.dateDebut
      ? new Date(body.dateDebut)
      : voyage.dateDebut;

    if (!dateDebut) {
      return NextResponse.json(
        { error: "dateDebut requise pour calculer l'épargne mensuelle" },
        { status: 400 }
      );
    }

    const epargneMensuelle = calculerEpargneMensuelle({
      budgetTotal: body.budgetTotal,
      montantDejaEpargne: body.montantDejaEpargne,
      dateDepart: dateDebut,
    });

    const updated = await prisma.voyage.update({
      where: { id },
      data: {
        budgetTotal: body.budgetTotal,
        montantDejaEpargne: body.montantDejaEpargne ?? 0,
        dateDebut,
        epargneMensuelle,
      },
      include: VOYAGE_INCLUDE,
    });

    return NextResponse.json(serializeVoyage(updated));
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
