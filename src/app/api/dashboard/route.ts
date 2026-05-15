import { getDashboardState } from "@/server/repositories/dashboardRepository";
import { ok, serverError } from "@/app/api/_utils";

export async function GET() {
  try {
    return ok(await getDashboardState());
  } catch (error) {
    return serverError(error);
  }
}
