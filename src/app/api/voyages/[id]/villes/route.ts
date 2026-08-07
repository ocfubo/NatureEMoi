import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

const schema = z
  .object({
    nomVille: z.string().min(1).optional(),
    ordre: z.number().int().min(1).optional(),
    nbJours: z.number().int().min(1).optional(),
    etapes: z
      .array(
        z.object({
          nomVille: z.string().min(1),
          ordre: z.number().int().min(1),
          nbJours: z.number().int().min(1),
        })
      )
      .optional(),
  })
  .refine((d) => Boolean(d.etapes?.length) || Boolean(d.nomVille), {
    message: "nomVille ou etapes requis",
  });

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const voyage = await prisma.voyage.findUnique({ where: { id } });
    if (!voyage) {
      return NextResponse.json({ error: "Voyage introuvable" }, { status: 404 });
    }

    const body = schema.parse(await req.json());

    // Remplacement bulk des étapes (questionnaire)
    if (body.etapes) {
      await prisma.$transaction([
        prisma.logement.deleteMany({ where: { voyageId: id } }),
        prisma.activite.updateMany({
          where: { voyageId: id },
          data: { villeEtapeId: null },
        }),
        prisma.villeEtape.deleteMany({ where: { voyageId: id } }),
        prisma.villeEtape.createMany({
          data: body.etapes.map((e) => ({
            voyageId: id,
            nomVille: e.nomVille,
            ordre: e.ordre,
            nbJours: e.nbJours,
          })),
        }),
      ]);
      const villes = await prisma.villeEtape.findMany({
        where: { voyageId: id },
        orderBy: { ordre: "asc" },
      });
      return NextResponse.json(villes, { status: 201 });
    }

    const maxOrdre = await prisma.villeEtape.aggregate({
      where: { voyageId: id },
      _max: { ordre: true },
    });

    const ville = await prisma.villeEtape.create({
      data: {
        voyageId: id,
        nomVille: body.nomVille!,
        ordre: body.ordre ?? (maxOrdre._max.ordre ?? 0) + 1,
        nbJours: body.nbJours ?? 1,
      },
    });

    return NextResponse.json(ville, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
