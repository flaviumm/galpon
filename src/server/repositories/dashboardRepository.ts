import { prisma } from "@/lib/prisma";
import { mapCategory, mapItem, mapItemPhoto, mapLocation, mapMovement, mapSpace } from "@/server/mappers";
import { getActiveSpace } from "@/server/repositories/spacesRepository";
import type { InventoryState } from "@/types/domain";

export async function getDashboardState(): Promise<InventoryState> {
  const activeSpace = await getActiveSpace();

  const [space, locations, categories, items, photos, movements] = await Promise.all([
    prisma.space.findUniqueOrThrow({ where: { id: activeSpace.id } }),
    prisma.location.findMany({
      where: { spaceId: activeSpace.id },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.item.findMany({
      where: { spaceId: activeSpace.id, status: { not: "deleted" } },
      orderBy: { updatedAt: "desc" }
    }),
    prisma.itemPhoto.findMany({
      where: { item: { spaceId: activeSpace.id } },
      orderBy: { createdAt: "desc" }
    }),
    prisma.movementHistory.findMany({
      where: { item: { spaceId: activeSpace.id } },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return {
    space: mapSpace(space),
    locations: locations.map(mapLocation),
    categories: categories.map(mapCategory),
    items: items.map(mapItem),
    photos: photos.map(mapItemPhoto),
    movements: movements.map(mapMovement)
  };
}
