import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  titre: z.string().min(1).optional(),
  origine: z.enum(["predefinie", "ajoutee_client"]).optional(),
  villeEtapeId: z.string().uuid().optional().nullable(),
  remplacer: z.boolean().optional(),
  activites: z
    .array(
      z.object({
        titre: z.string().min(1),
        origine: z.enum(["predefinie", "ajoutee_client"]),
        villeEtapeId: z.string().uuid().optional().nullable(),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const voyage = await prisma.voyage.findUnique({ where: { id } });
    if (!voyage) {
      return NextResponse.json({ error: "Voyage introuvable" }, { status: 404 });
    }

    const body = schema.parse(await req.json());

    if (body.activites) {
      await prisma.$transaction([
        prisma.activite.deleteMany({ where: { voyageId: id } }),
        prisma.activite.createMany({
          data: body.activites.map((a) => ({
            voyageId: id,
            titre: a.titre,
            origine: a.origine,
            villeEtapeId: a.villeEtapeId ?? null,
          })),
        }),
      ]);
      const activites = await prisma.activite.findMany({ where: { voyageId: id } });
      return NextResponse.json(activites, { status: 201 });
    }

    if (!body.titre || !body.origine) {
      return NextResponse.json(
        { error: "titre et origine requis" },
        { status: 400 }
      );
    }

    const activite = await prisma.activite.create({
      data: {
        voyageId: id,
        titre: body.titre,
        origine: body.origine,
        villeEtapeId: body.villeEtapeId ?? null,
      },
    });

    return NextResponse.json(activite, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
