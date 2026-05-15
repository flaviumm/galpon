import type { Location } from "@/types/domain";

export function getLocationName(locations: Location[], locationId?: string) {
  return locations.find((location) => location.id === locationId)?.name ?? "Sin ubicacion";
}

export function findLocationByName(locations: Location[], name: string) {
  return locations.find((location) => location.name.toLowerCase() === name.toLowerCase());
}
