import { initialInventoryState } from "@/lib/mock-data";
import type { InventoryState, Item, Location, MovementHistory } from "@/types/domain";

const STORAGE_KEY = "galpon-inteligente-state";

export function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function loadInventoryState(): InventoryState {
  if (typeof window === "undefined") {
    return initialInventoryState;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return initialInventoryState;
  }

  try {
    return JSON.parse(stored) as InventoryState;
  } catch {
    return initialInventoryState;
  }
}

export function saveInventoryState(state: InventoryState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function upsertLocation(state: InventoryState, location: Location): InventoryState {
  const exists = state.locations.some((current) => current.id === location.id);
  const locations = exists
    ? state.locations.map((current) => (current.id === location.id ? location : current))
    : [...state.locations, location];

  return { ...state, locations };
}

export function deactivateLocation(state: InventoryState, locationId: string): InventoryState {
  return {
    ...state,
    locations: state.locations.map((location) =>
      location.id === locationId
        ? { ...location, status: "inactive", isPotential: false, updatedAt: new Date().toISOString() }
        : location
    )
  };
}

export function upsertItem(state: InventoryState, item: Item, reason = "Actualizacion manual"): InventoryState {
  const previous = state.items.find((current) => current.id === item.id);
  const exists = Boolean(previous);
  const items = exists ? state.items.map((current) => (current.id === item.id ? item : current)) : [...state.items, item];

  const moved = previous && previous.locationId !== item.locationId;
  const movement: MovementHistory | undefined = moved
    ? {
        id: createId("mov"),
        itemId: item.id,
        fromLocationId: previous.locationId,
        toLocationId: item.locationId,
        reason,
        createdAt: new Date().toISOString()
      }
    : undefined;

  return {
    ...state,
    items,
    movements: movement ? [movement, ...state.movements] : state.movements
  };
}

export function archiveItem(state: InventoryState, itemId: string): InventoryState {
  return {
    ...state,
    items: state.items.map((item) =>
      item.id === itemId
        ? { ...item, status: "archived", active: false, updatedAt: new Date().toISOString() }
        : item
    )
  };
}
