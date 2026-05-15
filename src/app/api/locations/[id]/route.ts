import { ok, serverError } from "@/app/api/_utils";
import { deactivateLocation } from "@/server/repositories/locationsRepository";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return ok(await deactivateLocation(id));
  } catch (error) {
    return serverError(error);
  }
}
