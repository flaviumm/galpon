# AGENTS.md

## Proyecto

Este repositorio contiene una web app llamada provisionalmente “Galpón Inteligente”.

La app permite mapear un galpón personal, registrar ubicaciones físicas, identificar objetos mediante foto e IA, clasificarlos por categoría, asignarlos a una ubicación y consultarlos luego desde un inventario.

## Prioridades

- Mantener el MVP simple.
- Priorizar claridad de uso en celular.
- Separar UI, lógica de negocio y acceso a datos.
- Evitar dependencias innecesarias.
- Mantener el código tipado con TypeScript.
- Preparar integraciones externas como servicios desacoplados.

## Stack esperado

- Next.js
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- Servicio mock para IA visual
- Storage desacoplado para imágenes

## Estilo de desarrollo

- Crear componentes pequeños y reutilizables.
- Evitar lógica pesada dentro de componentes visuales.
- Usar nombres claros en inglés para código.
- Usar textos visibles en español para la interfaz.
- Antes de cambios grandes, proponer un plan.
- Después de implementar, indicar archivos modificados y comandos de validación.

## Validación

Cuando modifiques código, intenta correr:

```bash
npm run lint
npm run build