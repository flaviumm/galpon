import { badRequest, ok, serverError } from "@/app/api/_utils";
import { classifyObjectImage } from "@/services/aiClassification";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return badRequest("Debe enviarse una imagen en el campo image.");
    }

    return ok(await classifyObjectImage(file));
  } catch (error) {
    return serverError(error);
  }
}
