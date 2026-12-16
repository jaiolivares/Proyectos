---
applyTo: "src/**,tests/**"
---

# Creación de endpoints CRUD (base: Taller)

Para crear o modificar un CRUD, usa Taller como referencia y adapta los campos, relaciones y reglas a la entidad. Revisa el esquema Prisma y los contratos existentes antes de implementar; no cambies el comportamiento de otros endpoints.

## Archivos de referencia

- Controlador: `src/controllers/vehiculos/taller.controller.ts`.
- Validadores: `src/controllers/vehiculos/validators/tallerCreate.validator.ts` y `tallerUpdate.validator.ts`.
- DTO: `src/dtos/vehiculos/taller/`.
- Modelo: `src/models/vehiculos/taller.model.ts`.
- Servicios: `src/services/commands/vehiculos/taller/taller.command.service.ts` y `src/services/queries/vehiculos/taller/taller.query.service.ts`.
- Repositorios: `src/repositories/commands/vehiculos/taller/taller.command.repository.ts` y `src/repositories/queries/vehiculos/taller/taller.query.repository.ts`.
- Rutas: `src/routes/vehiculos/taller.routes.ts` y su registro en `src/routes/index.ts`.
- Pruebas: `tests/routes/taller.routes.test.ts`, `tests/services/taller.*.service.test.ts` y `tests/repositories/taller.*.repository.test.ts`.

## Capas y contrato

1. Define el modelo y los DTO de lectura, creación y actualización según los campos y relaciones reales. Usa DTO separados para request y response, como en Taller.
2. Separa consultas y comandos en repositorios y servicios. Los repositorios acceden a Prisma mediante `src/prisma.ts`; los servicios aplican reglas de negocio, comprueban la existencia de registros y relaciones y mapean las respuestas. Valida una relación opcional de actualización solo cuando se proporciona.
3. Implementa validadores de creación y actualización. Comprueba tipos, campos requeridos y restricciones de la entidad; para PATCH acepta campos parciales válidos y rechaza un body sin campos actualizables. Normaliza el body con `NormalizaBody` antes de validarlo, considerando también su tratamiento de fechas.
4. Implementa en el controlador `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar` y `eliminar`. Convierte y valida el ID, usa los servicios correspondientes y responde con `Respuesta<T>`, `respuestaOk` y `respuestaError` de `src/dtos/utils/respuesta.dto.ts`.
5. Sigue el contrato de Taller salvo que exista otro contrato explícito: 200 para consultas y actualizaciones exitosas, 201 para creación, 200 para eliminación, 400 para ID o body inválidos y 404 para entidad o relación inexistente; el listado vacío de Taller responde 404. Ajusta mensajes a la entidad.
6. Maneja explícitamente errores esperados y propaga los inesperados al middleware de errores de Express. No envíes una segunda respuesta después de invocar un middleware que ya responde ni expongas detalles internos como mensaje de error.
7. Define las rutas `GET /obtenerTodos`, `GET /obtenerPorId/:id`, `POST /crear`, `PATCH /actualizar/:id` y `DELETE /eliminar/:id`, aplicando `createRateLimiter()` y vinculando los métodos del controlador. Registra el router en `src/routes/index.ts` bajo `/api/<entidad>`, con `authMiddleware` como en Taller, salvo que se solicite otra política.

## Pruebas y validación

- Agrega pruebas enfocadas con Jest y Supertest, siguiendo las pruebas de Taller: operaciones exitosas, ID y body inválidos, entidad o relación inexistente, normalización, actualización parcial y propagación de errores inesperados cuando corresponda.
- Prueba las reglas de negocio y el acceso al repositorio con mocks en sus capas respectivas. No dependas de una base de datos real para pruebas unitarias.
- Ejecuta las pruebas afectadas con `npx jest --runInBand <ruta-del-test>` y comprueba tipos con `npm run build`. Informa cualquier fallo preexistente o impedimento.
