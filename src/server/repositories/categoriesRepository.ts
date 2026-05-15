import { prisma } from "@/lib/prisma";
import { mapCategory } from "@/server/mappers";

export async function listCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" }
  });

  return categories.map(mapCategory);
}
