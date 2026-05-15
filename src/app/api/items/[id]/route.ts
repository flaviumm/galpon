import { notFound, ok, serverError } from "@/app/api/_utils";
import { archiveItem, getItem, listMovements } from "@/server/repositories/itemsRepository";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const item = await getItem(id);
    if (!item) {
      return notFound("Objeto no encontrado.");
    }

    return ok({
      item,
      movements: await listMovements(id)
    });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return ok(await archiveItem(id));
  } catch (error) {
    return serverError(error);
  }
}
