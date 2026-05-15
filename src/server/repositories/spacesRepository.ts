import { prisma } from "@/lib/prisma";
import { mapSpace } from "@/server/mappers";

export async function getActiveSpace() {
  const space =
    (await prisma.space.findFirst({
      orderBy: { createdAt: "asc" }
    })) ??
    (await prisma.space.create({
      data: {
        name: "Galpon de casa",
        description: "Espacio principal para ordenar objetos."
      }
    }));

  return mapSpace(space);
}
