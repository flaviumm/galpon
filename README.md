# Galpon Inteligente

MVP para ordenar un galpon personal: mapa de ubicaciones, identificacion mock de objetos con foto e inventario ABM.

## Requisitos

- Node.js 20+
- PostgreSQL, solo si vas a usar Prisma contra una base real

## Comandos

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:3000`.

Para preparar Prisma con PostgreSQL:

```bash
copy .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## Estado del MVP

- La UI funciona con datos locales persistidos en `localStorage`.
- La UI intenta usar `/api/*` primero y cae a datos locales si PostgreSQL aun no esta disponible.
- Prisma ya tiene schema, repositorios server-side y seed inicial para migrar a PostgreSQL.
- La clasificacion de IA pasa por `/api/ai/classify` y usa un mock desacoplado en `src/services/aiClassification.ts`.
- El storage de imagenes usa preview local/base64 temporal y queda preparado para reemplazarse por Supabase Storage o similar.

## Camino a produccion

1. Configurar `DATABASE_URL` en `.env`.
2. Ejecutar:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

3. Verificar salud de API y base:

```bash
curl http://localhost:3000/api/health
```

4. En deploy productivo, poner:

```bash
NEXT_PUBLIC_ENABLE_LOCAL_FALLBACK="false"
```

5. Reemplazar el mock de IA por una API multimodal real manteniendo el contrato de `AiClassificationResult`.

Ver tambien [docs/production.md](docs/production.md).

Para Supabase, ver [docs/supabase.md](docs/supabase.md).

## Autenticacion

La app usa Auth.js con Credentials y Prisma.

Usuario seed de desarrollo:

```txt
admin@galpon.local
admin1234
```

En produccion cambiar la clave inicial, definir `AUTH_SECRET` y mantener `NEXT_PUBLIC_ENABLE_LOCAL_FALLBACK="false"`.
