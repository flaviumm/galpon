import type { ItemPayload } from "@/server/repositories/itemsRepository";
import { badRequest, ok, readJson, serverError } from "@/app/api/_utils";
import { listItems, upsertItem } from "@/server/repositories/itemsRepository";
import { getActiveSpace } from "@/server/repositories/spacesRepository";

export async function GET() {
  try {
    const space = await getActiveSpace();
    return ok(await listItems(space.id));
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = await readJson<Partial<ItemPayload>>(request);
    if (!payload?.name || !payload.status) {
      return badRequest("Faltan campos obligatorios para guardar el objeto.");
    }

    const space = await getActiveSpace();
    const item = await upsertItem({
      id: payload.id,
      spaceId: payload.spaceId ?? space.id,
      categoryId: payload.categoryId,
      locationId: payload.locationId,
      name: payload.name,
      description: payload.description,
      quantity: payload.quantity ?? 1,
      condition: payload.condition,
      status: payload.status,
      notes: payload.notes,
      tags: payload.tags ?? [],
      aiConfidence: payload.aiConfidence,
      createdByAi: Boolean(payload.createdByAi)
    });

    return ok(item);
  } catch (error) {
    return serverError(error);
  }
}
