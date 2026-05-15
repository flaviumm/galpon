import type { InventoryState } from "@/types/domain";

const now = new Date().toISOString();

export const initialInventoryState: InventoryState = {
  space: {
    id: "demo-space",
    name: "Galpon de casa",
    description: "Mapa inicial del galpon personal.",
    createdAt: now,
    updatedAt: now
  },
  categories: [
    "Herramientas manuales",
    "Herramientas electricas",
    "Tornillos, clavos y fijaciones",
    "Pintura y mantenimiento",
    "Jardineria",
    "Electricidad",
    "Plomeria",
    "Repuestos",
    "Limpieza",
    "Temporada",
    "Camping",
    "Auto / moto / bicicleta",
    "Seguridad",
    "Varios"
  ].map((name, index) => ({
    id: `cat-${index + 1}`,
    name,
    color: ["#426456", "#b76d3b", "#486a88", "#8a5b70"][index % 4],
    createdAt: now,
    updatedAt: now
  })),
  locations: [
    {
      id: "loc-1",
      spaceId: "demo-space",
      name: "Zona herramientas",
      type: "zone",
      status: "occupied",
      isPotential: false,
      sortOrder: 1,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "loc-2",
      spaceId: "demo-space",
      parentLocationId: "loc-1",
      name: "Estante A",
      type: "shelf",
      status: "available",
      isPotential: false,
      sortOrder: 2,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "loc-3",
      spaceId: "demo-space",
      parentLocationId: "loc-2",
      name: "Caja fijaciones",
      type: "box",
      status: "full",
      isPotential: false,
      sortOrder: 3,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "loc-4",
      spaceId: "demo-space",
      name: "Pared norte",
      type: "wall",
      status: "potential",
      isPotential: true,
      sortOrder: 4,
      createdAt: now,
      updatedAt: now
    }
  ],
  items: [
    {
      id: "item-1",
      spaceId: "demo-space",
      categoryId: "cat-2",
      locationId: "loc-2",
      name: "Taladro inalambrico",
      quantity: 1,
      condition: "Bueno",
      status: "active",
      notes: "Incluye bateria y cargador.",
      tags: ["taladro", "herramienta", "bateria"],
      aiConfidence: 0.87,
      createdByAi: true,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "item-2",
      spaceId: "demo-space",
      categoryId: "cat-3",
      locationId: "loc-3",
      name: "Caja de tornillos surtidos",
      quantity: 1,
      condition: "Usado",
      status: "active",
      notes: "Medidas mezcladas.",
      tags: ["tornillos", "fijaciones"],
      aiConfidence: 0.62,
      createdByAi: true,
      active: true,
      createdAt: now,
      updatedAt: now
    }
  ],
  photos: [],
  movements: []
};
