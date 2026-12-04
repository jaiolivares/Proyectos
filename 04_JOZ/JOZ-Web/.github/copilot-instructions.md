# JOZ-Web - Instrucciones para GitHub Copilot

Aplicación web en React + TypeScript + MUI + Vite, con tests en Vitest y Testing Library.

## Comandos

- `npm run dev`: servidor de desarrollo.
- `npm run build`: build de producción (`vite build`).
- `npm test`: ejecuta `vitest run`.
- Para validar un cambio, ejecuta `npx vitest run <ruta-del-test>` sobre los tests afectados.

## Convenciones generales

- Para crear o actualizar un CRUD, replica la estructura y lógica de **Talleres**, archivo por archivo, adaptando únicamente lo necesario para la entidad y su API. Ver `instructions/crud.instructions.md` (se aplica a `src/**`).
- No sustituyas la implementación de Talleres por componentes genéricos, wrappers u otra arquitectura solo porque el resultado sea equivalente; cambia el patrón únicamente si se solicita explícitamente.
- Los textos de interfaz están en español.
- Cada CRUD usa explícitamente su propio hook, servicio y componentes. No uses `useCrudResource` ni `ApiCrudService` para CRUD nuevos.
- Los filtros y búsquedas se hacen en el cliente con `includesNormalized` (`src/utils/text`).
- No agregues paginador en los CRUD de listado, salvo que se pida explícitamente.
- Los tests van en `tests/`, reflejando la estructura de `src/`.
- Comenta el código solo cuando haga falta aclarar algo que no es evidente.
