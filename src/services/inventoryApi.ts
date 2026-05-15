import { classifyObjectImage as classifyObjectImageMock } from "@/services/aiClassification";
import {
  archiveItem as archiveLocalItem,
  deactivateLocation as deactivateLocalLocation,
  loadInventoryState,
  saveInventoryState,
  upsertItem as upsertLocalItem,
  upsertLocation as upsertLocalLocation
} from "@/services/localInventory";
import type { AiClassificationResult, InventoryState, Item, Location } from "@/types/domain";

type ApiEnvelope<T> = {
  data?: T;
  error?: string;
};

export type DataSource = "api" | "local";

export type InventoryLoadResult = {
  state: InventoryState;
  source: DataSource;
};

function localFallbackEnabled() {
  return process.env.NEXT_PUBLIC_ENABLE_LOCAL_FALLBACK !== "false";
}

function localResult(state: InventoryState): InventoryLoadResult {
  if (!localFallbackEnabled()) {
    throw new Error("La API no esta disponible y el fallback local esta deshabilitado.");
  }

  return { state, source: "local" };
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    }
  });
  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || payload.error || !payload.data) {
    throw new Error(payload.error ?? `Request failed: ${response.status}`);
  }

  return payload.data;
}

async function requestForm<T>(url: string, body: FormData): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    body
  });
  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || payload.error || !payload.data) {
    throw new Error(payload.error ?? `Request failed: ${response.status}`);
  }

  return payload.data;
}

export async function loadInventory(): Promise<InventoryLoadResult> {
  try {
    const state = await requestJson<InventoryState>("/api/dashboard");
    saveInventoryState(state);
    return { state, source: "api" };
  } catch {
    return localResult(loadInventoryState());
  }
}

export async function refreshInventory(fallback: InventoryState): Promise<InventoryLoadResult> {
  try {
    const state = await requestJson<InventoryState>("/api/dashboard");
    saveInventoryState(state);
    return { state, source: "api" };
  } catch {
    return localResult(fallback);
  }
}

export async function saveLocation(current: InventoryState, location: Location): Promise<InventoryLoadResult> {
  try {
    await requestJson<Location>("/api/locations", {
      method: "POST",
      body: JSON.stringify(location)
    });
    return refreshInventory(current);
  } catch {
    const state = upsertLocalLocation(current, location);
    saveInventoryState(state);
    return localResult(state);
  }
}

export async function deactivateLocation(current: InventoryState, locationId: string): Promise<InventoryLoadResult> {
  try {
    await requestJson<Location>(`/api/locations/${locationId}`, {
      method: "DELETE"
    });
    return refreshInventory(current);
  } catch {
    const state = deactivateLocalLocation(current, locationId);
    saveInventoryState(state);
    return localResult(state);
  }
}

export async function saveItem(current: InventoryState, item: Item): Promise<InventoryLoadResult> {
  try {
    await requestJson<Item>("/api/items", {
      method: "POST",
      body: JSON.stringify(item)
    });
    return refreshInventory(current);
  } catch {
    const state = upsertLocalItem(current, item, "Cambio de ubicacion desde inventario");
    saveInventoryState(state);
    return localResult(state);
  }
}

export async function archiveItem(current: InventoryState, itemId: string): Promise<InventoryLoadResult> {
  try {
    await requestJson<Item>(`/api/items/${itemId}`, {
      method: "DELETE"
    });
    return refreshInventory(current);
  } catch {
    const state = archiveLocalItem(current, itemId);
    saveInventoryState(state);
    return localResult(state);
  }
}

export async function classifyObjectImage(file: File): Promise<AiClassificationResult> {
  const formData = new FormData();
  formData.set("image", file);

  try {
    return await requestForm<AiClassificationResult>("/api/ai/classify", formData);
  } catch {
    if (!localFallbackEnabled()) {
      throw new Error("La API de clasificacion no esta disponible.");
    }

    return classifyObjectImageMock(file);
  }
}
