import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/encryption";
import { serializeVoyage, VOYAGE_INCLUDE } from "@/lib/serialize";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  consentementSante: z.boolean(),
  voyageurs: z
    .array(
      z.object({
        allergies: z.string().optional().nullable(),
        alimentsExclus: z.string().optional().nullable(),
        mobiliteReduite: z.boolean().default(false),
        poussette: z.boolean().default(false),
      })
    )
    .default([]),
  animaux: z
    .array(
      z.object({
        race: z.string().optional().nullable(),
        vaccinsAJour: z.boolean().optional().nullable(),
        nomsVaccins: z.string().optional().nullable(),
      })
    )
    .default([]),
});

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const voyage = await prisma.voyage.findUnique({ where: { id } });
    if (!voyage) {
      return NextResponse.json({ error: "Voyage introuvable" }, { status: 404 });
    }

    const body = schema.parse(await req.json());

    if (!body.consentementSante) {
      return NextResponse.json(
        {
          error:
            "Le consentement du client est requis pour enregistrer les données de santé.",
        },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.voyage.update({
        where: { id },
        data: { consentementSante: true },
      });

      await tx.voyageur.deleteMany({ where: { voyageId: id } });
      await tx.animalCompagnie.deleteMany({ where: { voyageId: id } });

      if (body.voyageurs.length > 0) {
        await tx.voyageur.createMany({
          data: body.voyageurs.map((v) => ({
            voyageId: id,
            allergies: encrypt(v.allergies),
            alimentsExclus: encrypt(v.alimentsExclus),
            mobiliteReduite: v.mobiliteReduite,
            poussette: v.poussette,
          })),
        });
      }

      if (body.animaux.length > 0) {
        await tx.animalCompagnie.createMany({
          data: body.animaux.map((a) => ({
            voyageId: id,
            race: a.race ?? null,
            vaccinsAJour: a.vaccinsAJour ?? null,
            nomsVaccins: encrypt(a.nomsVaccins),
          })),
        });
      }
    });

    const updated = await prisma.voyage.findUnique({
      where: { id },
      include: VOYAGE_INCLUDE,
    });

    return NextResponse.json(serializeVoyage(updated!));
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
