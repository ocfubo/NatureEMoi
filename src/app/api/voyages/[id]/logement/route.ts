import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  type: z.enum(["hotel", "ryokan", "auberge_jeunesse", "autre"]).optional(),
  villeEtapeId: z.string().uuid().optional(),
  // Appliquer un même type à toutes les villes du voyage
  typeGlobal: z.enum(["hotel", "ryokan", "auberge_jeunesse", "autre"]).optional(),
  logements: z
    .array(
      z.object({
        villeEtapeId: z.string().uuid(),
        type: z.enum(["hotel", "ryokan", "auberge_jeunesse", "autre"]),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const voyage = await prisma.voyage.findUnique({
      where: { id },
      include: { villes: true },
    });
    if (!voyage) {
      return NextResponse.json({ error: "Voyage introuvable" }, { status: 404 });
    }

    const body = schema.parse(await req.json());

    if (body.typeGlobal) {
      await prisma.logement.deleteMany({ where: { voyageId: id } });
      if (voyage.villes.length > 0) {
        await prisma.logement.createMany({
          data: voyage.villes.map((v) => ({
            voyageId: id,
            villeEtapeId: v.id,
            type: body.typeGlobal!,
          })),
        });
      }
      const logements = await prisma.logement.findMany({ where: { voyageId: id } });
      return NextResponse.json(logements, { status: 201 });
    }

    if (body.logements) {
      await prisma.$transaction([
        prisma.logement.deleteMany({ where: { voyageId: id } }),
        prisma.logement.createMany({
          data: body.logements.map((l) => ({
            voyageId: id,
            villeEtapeId: l.villeEtapeId,
            type: l.type,
          })),
        }),
      ]);
      const logements = await prisma.logement.findMany({ where: { voyageId: id } });
      return NextResponse.json(logements, { status: 201 });
    }

    if (!body.type || !body.villeEtapeId) {
      return NextResponse.json(
        { error: "type et villeEtapeId requis" },
        { status: 400 }
      );
    }

    const existing = await prisma.logement.findFirst({
      where: { voyageId: id, villeEtapeId: body.villeEtapeId },
    });

    const logement = existing
      ? await prisma.logement.update({
          where: { id: existing.id },
          data: { type: body.type },
        })
      : await prisma.logement.create({
          data: {
            voyageId: id,
            villeEtapeId: body.villeEtapeId,
            type: body.type,
          },
        });

    return NextResponse.json(logement, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
