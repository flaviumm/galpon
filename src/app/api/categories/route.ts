import { ok, serverError } from "@/app/api/_utils";
import { listCategories } from "@/server/repositories/categoriesRepository";

export async function GET() {
  try {
    return ok(await listCategories());
  } catch (error) {
    return serverError(error);
  }
}
