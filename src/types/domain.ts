export type LocationType = "zone" | "shelf" | "box" | "drawer" | "cabinet" | "wall" | "container" | "other";
export type LocationStatus = "available" | "occupied" | "full" | "potential" | "inactive";
export type ItemStatus = "active" | "borrowed" | "broken" | "lost" | "archived" | "deleted";

export type Space = {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
};

export type Location = {
  id: string;
  spaceId: string;
  parentLocationId?: string;
  name: string;
  type: LocationType;
  description?: string;
  status: LocationStatus;
  isPotential: boolean;
  photoUrl?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
};

export type Item = {
  id: string;
  spaceId: string;
  categoryId?: string;
  locationId?: string;
  name: string;
  description?: string;
  quantity: number;
  condition?: string;
  status: ItemStatus;
  notes?: string;
  tags: string[];
  aiConfidence?: number;
  createdByAi: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
};

export type ItemPhoto = {
  id: string;
  itemId: string;
  url: string;
  type: "main" | "detail" | "label" | "other";
  createdAt: string;
};

export type MovementHistory = {
  id: string;
  itemId: string;
  fromLocationId?: string;
  toLocationId?: string;
  reason?: string;
  createdAt: string;
};

export type InventoryState = {
  space: Space;
  locations: Location[];
  categories: Category[];
  items: Item[];
  photos: ItemPhoto[];
  movements: MovementHistory[];
};

export type AiClassificationResult = {
  suggestedName: string;
  suggestedCategory: string;
  suggestedLocation: string;
  tags: string[];
  confidence: number;
  explanation: string;
};
