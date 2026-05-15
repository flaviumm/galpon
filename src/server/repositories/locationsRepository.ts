import type { LocationStatus, LocationType } from "@/types/domain";
import { prisma } from "@/lib/prisma";
import { mapLocation } from "@/server/mappers";

export type LocationPayload = {
  id?: string;
  spaceId: string;
  parentLocationId?: string;
  name: string;
  type: LocationType;
  description?: string;
  status: LocationStatus;
  isPotential: boolean;
  photoUrl?: string;
  sortOrder?: number;
};

export async function listLocations(spaceId: string) {
  const locations = await prisma.location.findMany({
    where: { spaceId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
  });

  return locations.map(mapLocation);
}

export async function upsertLocation(payload: LocationPayload) {
  const status = payload.isPotential ? "potential" : payload.status;

  const location = payload.id
    ? await prisma.location.update({
        where: { id: payload.id },
        data: {
          parentLocationId: payload.parentLocationId || null,
          name: payload.name,
          type: payload.type,
          description: payload.description || null,
          status,
          isPotential: payload.isPotential,
          photoUrl: payload.photoUrl || null,
          sortOrder: payload.sortOrder ?? 0
        }
      })
    : await prisma.location.create({
        data: {
          spaceId: payload.spaceId,
          parentLocationId: payload.parentLocationId || null,
          name: payload.name,
          type: payload.type,
          description: payload.description || null,
          status,
          isPotential: payload.isPotential,
          photoUrl: payload.photoUrl || null,
          sortOrder: payload.sortOrder ?? 0
        }
      });

  return mapLocation(location);
}

export async function deactivateLocation(locationId: string) {
  const location = await prisma.location.update({
    where: { id: locationId },
    data: {
      status: "inactive",
      isPotential: false
    }
  });

  return mapLocation(location);
}
