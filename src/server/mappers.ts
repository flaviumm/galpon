import type { Category as PrismaCategory, Item as PrismaItem, ItemPhoto as PrismaItemPhoto, Location as PrismaLocation, MovementHistory as PrismaMovementHistory, Space as PrismaSpace } from "@prisma/client";
import type { Category, Item, ItemPhoto, Location, MovementHistory, Space } from "@/types/domain";

function toIso(value: Date) {
  return value.toISOString();
}

function optional<T>(value: T | null): T | undefined {
  return value ?? undefined;
}

export function mapSpace(space: PrismaSpace): Space {
  return {
    id: space.id,
    name: space.name,
    description: optional(space.description),
    createdAt: toIso(space.createdAt),
    updatedAt: toIso(space.updatedAt)
  };
}

export function mapLocation(location: PrismaLocation): Location {
  return {
    id: location.id,
    spaceId: location.spaceId,
    parentLocationId: optional(location.parentLocationId),
    name: location.name,
    type: location.type,
    description: optional(location.description),
    status: location.status,
    isPotential: location.isPotential,
    photoUrl: optional(location.photoUrl),
    sortOrder: location.sortOrder,
    createdAt: toIso(location.createdAt),
    updatedAt: toIso(location.updatedAt)
  };
}

export function mapCategory(category: PrismaCategory): Category {
  return {
    id: category.id,
    name: category.name,
    description: optional(category.description),
    color: optional(category.color),
    icon: optional(category.icon),
    createdAt: toIso(category.createdAt),
    updatedAt: toIso(category.updatedAt)
  };
}

export function mapItem(item: PrismaItem): Item {
  return {
    id: item.id,
    spaceId: item.spaceId,
    categoryId: optional(item.categoryId),
    locationId: optional(item.locationId),
    name: item.name,
    description: optional(item.description),
    quantity: item.quantity,
    condition: optional(item.condition),
    status: item.status,
    notes: optional(item.notes),
    tags: item.tags,
    aiConfidence: optional(item.aiConfidence),
    createdByAi: item.createdByAi,
    active: item.active,
    createdAt: toIso(item.createdAt),
    updatedAt: toIso(item.updatedAt),
    deletedAt: item.deletedAt ? toIso(item.deletedAt) : undefined
  };
}

export function mapItemPhoto(photo: PrismaItemPhoto): ItemPhoto {
  return {
    id: photo.id,
    itemId: photo.itemId,
    url: photo.url,
    type: photo.type,
    createdAt: toIso(photo.createdAt)
  };
}

export function mapMovement(movement: PrismaMovementHistory): MovementHistory {
  return {
    id: movement.id,
    itemId: movement.itemId,
    fromLocationId: optional(movement.fromLocationId),
    toLocationId: optional(movement.toLocationId),
    reason: optional(movement.reason),
    createdAt: toIso(movement.createdAt)
  };
}
