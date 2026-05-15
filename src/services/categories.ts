import type { Category } from "@/types/domain";

export function findCategoryByName(categories: Category[], name: string) {
  return categories.find((category) => category.name.toLowerCase() === name.toLowerCase());
}

export function getCategoryName(categories: Category[], categoryId?: string) {
  return categories.find((category) => category.id === categoryId)?.name ?? "Sin categoria";
}
