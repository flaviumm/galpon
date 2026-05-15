import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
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
];

async function main() {
  await prisma.user.upsert({
    where: { email: "admin@galpon.local" },
    update: {},
    create: {
      name: "Admin Galpon",
      email: "admin@galpon.local",
      passwordHash: await hash("admin1234", 12),
      role: "owner"
    }
  });

  const space = await prisma.space.upsert({
    where: { id: "demo-space" },
    update: {},
    create: {
      id: "demo-space",
      name: "Galpon de casa",
      description: "Espacio demo para ordenar herramientas, repuestos y objetos de uso ocasional."
    }
  });

  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  const zone = await prisma.location.upsert({
    where: { id: "loc-zona-herramientas" },
    update: {},
    create: {
      id: "loc-zona-herramientas",
      spaceId: space.id,
      name: "Zona herramientas",
      type: "zone",
      status: "occupied",
      sortOrder: 1
    }
  });

  const shelf = await prisma.location.upsert({
    where: { id: "loc-estante-a" },
    update: {},
    create: {
      id: "loc-estante-a",
      spaceId: space.id,
      parentLocationId: zone.id,
      name: "Estante A",
      type: "shelf",
      status: "available",
      sortOrder: 2
    }
  });

  await prisma.location.upsert({
    where: { id: "loc-caja-fijaciones" },
    update: {},
    create: {
      id: "loc-caja-fijaciones",
      spaceId: space.id,
      parentLocationId: shelf.id,
      name: "Caja fijaciones",
      type: "box",
      status: "full",
      sortOrder: 3
    }
  });

  const electric = await prisma.category.findUniqueOrThrow({ where: { name: "Herramientas electricas" } });
  await prisma.item.upsert({
    where: { id: "item-taladro-demo" },
    update: {},
    create: {
      id: "item-taladro-demo",
      spaceId: space.id,
      categoryId: electric.id,
      locationId: shelf.id,
      name: "Taladro inalambrico",
      quantity: 1,
      condition: "Bueno",
      status: "active",
      notes: "Incluye bateria y cargador.",
      tags: ["taladro", "herramienta", "bateria"],
      aiConfidence: 0.87,
      createdByAi: true
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
