# Supabase

Esta guia conecta Galpon Inteligente a Supabase Postgres usando Prisma.

## 1. Crear proyecto

Crear un proyecto en Supabase y guardar la password de la base.

## 2. Crear usuario para Prisma

En Supabase SQL Editor, ejecutar:

```sql
create user "prisma" with password 'REEMPLAZAR_PASSWORD_SEGURA' bypassrls createdb;

grant usage on schema public to "prisma";
grant create on schema public to "prisma";
grant all privileges on all tables in schema public to "prisma";
grant all privileges on all routines in schema public to "prisma";
grant all privileges on all sequences in schema public to "prisma";

alter default privileges in schema public grant all on tables to "prisma";
alter default privileges in schema public grant all on routines to "prisma";
alter default privileges in schema public grant all on sequences to "prisma";
```

## 3. Connection strings

Copiar `.env.supabase.example` a `.env` y completar:

```bash
copy .env.supabase.example .env
```

Usar:

- `DATABASE_URL`: conexion runtime de la app. Para Vercel/serverless, usar Transaction Pooler en puerto `6543` y agregar `?pgbouncer=true&schema=public`.
- `DIRECT_URL`: conexion para Prisma migrations. Usar Direct Connection si tu red soporta IPv6, o Session Pooler en puerto `5432`.

Ejemplos:

```env
DATABASE_URL="postgresql://prisma.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&schema=public"
DIRECT_URL="postgresql://prisma.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres?schema=public"
```

## 4. Migrar y seed

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Para deploy productivo:

```bash
npm run prisma:deploy
npm run prisma:seed
```

## 5. Verificar

```bash
npm run dev
curl http://localhost:3000/api/health
```

Debe responder:

```json
{ "status": "ok", "database": "ok" }
```

## 6. Login inicial

El seed crea:

```txt
admin@galpon.local
admin1234
```

Cambiar la clave inmediatamente despues de conectar la base real.
