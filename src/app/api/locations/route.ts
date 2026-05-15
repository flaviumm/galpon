import type { LocationPayload } from "@/server/repositories/locationsRepository";
import { badRequest, ok, readJson, serverError } from "@/app/api/_utils";
import { listLocations, upsertLocation } from "@/server/repositories/locationsRepository";
import { getActiveSpace } from "@/server/repositories/spacesRepository";

export async function GET() {
  try {
    const space = await getActiveSpace();
    return ok(await listLocations(space.id));
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = await readJson<Partial<LocationPayload>>(request);
    if (!payload?.name || !payload.type || !payload.status) {
      return badRequest("Faltan campos obligatorios para guardar la ubicacion.");
    }

    const space = await getActiveSpace();
    const location = await upsertLocation({
      id: payload.id,
      spaceId: payload.spaceId ?? space.id,
      parentLocationId: payload.parentLocationId,
      name: payload.name,
      type: payload.type,
      description: payload.description,
      status: payload.status,
      isPotential: Boolean(payload.isPotential),
      photoUrl: payload.photoUrl,
      sortOrder: payload.sortOrder
    });

    return ok(location);
  } catch (error) {
    return serverError(error);
  }
}
