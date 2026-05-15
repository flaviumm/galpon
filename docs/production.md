# Produccion

Esta etapa deja la app preparada para operar con PostgreSQL real en vez de depender de `localStorage`.

## Variables

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/galpon_inteligente?schema=public"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/galpon_inteligente?schema=public"
NEXT_PUBLIC_ENABLE_LOCAL_FALLBACK="false"
AUTH_SECRET="un-secreto-largo-y-aleatorio"
AUTH_URL="https://tu-dominio"
```

Para Supabase, ver [docs/supabase.md](supabase.md).

En desarrollo se puede dejar `NEXT_PUBLIC_ENABLE_LOCAL_FALLBACK="true"` para que la UI siga funcionando si la base no esta disponible.

## Base local con Docker

```bash
docker compose up -d postgres
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

El seed crea un usuario inicial de desarrollo:

```txt
admin@galpon.local
admin1234
```

Cambiar esa clave apenas se conecte la base real.

## Base local sin Docker

1. Crear la base `galpon_inteligente`.
2. Configurar `.env` con un `DATABASE_URL` valido.
3. Ejecutar:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## Verificacion

```bash
npm run lint
npm run build
curl http://localhost:3000/api/health
```

`/api/health` debe responder `status: ok` y `database: ok`.

## Pendientes para endurecer produccion

- Cambiar el usuario seed inicial y rotar `AUTH_SECRET` si fue compartido.
- Agregar recuperacion de contrasena o proveedor OAuth.
- Ownership por usuario en espacios, ubicaciones e items.
- Storage real para fotos.
- IA multimodal real.
- Observabilidad y logging estructurado.
- Backups y politicas de retencion de imagenes.
