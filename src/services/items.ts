import type { Item } from "@/types/domain";

export function searchItems(items: Item[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return items;
  }

  return items.filter((item) => {
    const haystack = [item.name, item.notes, item.description, item.tags.join(" ")].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(normalized);
  });
}

export function isLowAiConfidence(item: Item) {
  return item.createdByAi && typeof item.aiConfidence === "number" && item.aiConfidence < 0.7;
}
