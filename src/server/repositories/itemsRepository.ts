import type { ItemStatus } from "@/types/domain";
import { prisma } from "@/lib/prisma";
import { mapItem, mapMovement } from "@/server/mappers";

export type ItemPayload = {
  id?: string;
  spaceId: string;
  categoryId?: string;
  locationId?: string;
  name: string;
  description?: string;
  quantity: number;
  condition?: string;
  status: ItemStatus;
  notes?: string;
  tags: string[];
  aiConfidence?: number;
  createdByAi: boolean;
};

function isActiveStatus(status: ItemStatus) {
  return status === "active" || status === "borrowed" || status === "broken" || status === "lost";
}

export async function listItems(spaceId: string) {
  const items = await prisma.item.findMany({
    where: {
      spaceId,
      status: { not: "deleted" }
    },
    orderBy: { updatedAt: "desc" }
  });

  return items.map(mapItem);
}

export async function getItem(itemId: string) {
  const item = await prisma.item.findUnique({
    where: { id: itemId }
  });

  return item ? mapItem(item) : null;
}

export async function upsertItem(payload: ItemPayload, reason = "Actualizacion manual") {
  const existing = payload.id
    ? await prisma.item.findUnique({
        where: { id: payload.id }
      })
    : null;

  const item = await prisma.$transaction(async (tx) => {
    const saved = existing
      ? await tx.item.update({
          where: { id: existing.id },
          data: {
            categoryId: payload.categoryId || null,
            locationId: payload.locationId || null,
            name: payload.name,
            description: payload.description || null,
            quantity: payload.quantity,
            condition: payload.condition || null,
            status: payload.status,
            notes: payload.notes || null,
            tags: payload.tags,
            aiConfidence: payload.aiConfidence,
            createdByAi: payload.createdByAi,
            active: isActiveStatus(payload.status),
            deletedAt: payload.status === "deleted" ? new Date() : null
          }
        })
      : await tx.item.create({
          data: {
            spaceId: payload.spaceId,
            categoryId: payload.categoryId || null,
            locationId: payload.locationId || null,
            name: payload.name,
            description: payload.description || null,
            quantity: payload.quantity,
            condition: payload.condition || null,
            status: payload.status,
            notes: payload.notes || null,
            tags: payload.tags,
            aiConfidence: payload.aiConfidence,
            createdByAi: payload.createdByAi,
            active: isActiveStatus(payload.status),
            deletedAt: payload.status === "deleted" ? new Date() : null
          }
        });

    if (existing && existing.locationId !== saved.locationId) {
      await tx.movementHistory.create({
        data: {
          itemId: saved.id,
          fromLocationId: existing.locationId,
          toLocationId: saved.locationId,
          reason
        }
      });
    }

    return saved;
  });

  return mapItem(item);
}

export async function archiveItem(itemId: string) {
  const item = await prisma.item.update({
    where: { id: itemId },
    data: {
      status: "archived",
      active: false
    }
  });

  return mapItem(item);
}

export async function listMovements(itemId: string) {
  const movements = await prisma.movementHistory.findMany({
    where: { itemId },
    orderBy: { createdAt: "desc" }
  });

  return movements.map(mapMovement);
}
