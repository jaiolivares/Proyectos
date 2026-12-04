---
applyTo: "src/**"
---

# Receta para crear un CRUD (base: Talleres)

Usa el CRUD **Talleres** como plantilla. Sus archivos son:

- Página: `src/pages/vehiculos/Talleres.tsx`
- Hook: `src/hooks/useTalleresCrud.ts`
- Servicio: `src/services/vehiculos/taller.service.ts`
- Componentes: `src/components/vehiculos/talleres/` (Filters, Table, Message, FormDialog, DeleteDialog, PageHeader)
- Tests: `tests/hooks/useTalleresCrud.test.ts`

Para un CRUD nuevo, reemplaza `<Entidad>`/`<entidad>` por el nombre del módulo (por ejemplo, `Persona`/`persona`) y sigue estos pasos en orden.

Al crear o actualizar un CRUD, lee cada archivo de Talleres y replica su estructura, responsabilidades, composición y lógica, no solo el resultado visual. Crea un archivo equivalente para cada componente de Talleres y compáralos antes de finalizar. Adapta nombres, campos, relaciones, validaciones y endpoints a la entidad sin perder su comportamiento existente. No reemplaces componentes de Talleres por wrappers de componentes genéricos ni cambies la arquitectura salvo que se solicite explícitamente.

## 1. Modelo

- Crea `src/models/<modulo>/<entidad>.ts` con la interfaz de la entidad y el payload, siguiendo `src/models/vehiculos/taller.ts`.
- Mantén los nombres de propiedades que devuelve la API.

## 2. Servicio

- Crea `src/services/<modulo>/<entidad>.service.ts`.
- Define una interfaz `I<Entidad>Service` y una clase `<Entidad>Service` con métodos explícitos (`fetchAll`, `create`, `update`, `remove`). No uses `ApiCrudService`.
- Usa `http` de `src/api/httpClient`.
- Normaliza los errores con `error.response.data.Mensaje`.
- En la consulta de listado, un 404 devuelve `[]`.
- Sigue el patrón de `taller.service.ts`.

## 3. Hook

- Crea `src/hooks/use<Entidades>Crud.ts`, siguiendo `useTalleresCrud.ts`.
- Recibe un servicio opcional para facilitar los tests.
- Expone la lista, el seleccionado y las acciones `load`, `create`, `update`, `delete`, además de los mensajes de éxito y error.
- Ordena por Id descendente.
- Tras crear, recarga desde el servidor.
- Tras actualizar, recarga la lista para obtener sus relaciones. Maneja explícitamente cualquier error de recarga; no supongas que una excepción se propagará si la función de carga la captura.

## 4. Componentes

En `src/components/<modulo>/<entidades>/`:

- **Filters**: sigue `TalleresFilters` con un estado y una función de cambio por campo, controles declarados directamente y botón "Limpiar" en la grilla. Las opciones de los selectores salen de los datos; la página aplica los filtros con `includesNormalized`.
- **Table**: grilla MUI siguiendo `TallerTable`. Recibe `totalCount`.
- **Message**: muestra mensajes de éxito o error, el indicador de carga y la tabla, como `TalleresMessage`.
- **FormDialog**: implementa el diálogo de alta y edición siguiendo `TallerFormDialog`, adaptando campos y relaciones.
- **DeleteDialog**: implementa el diálogo directamente con componentes MUI, siguiendo `TallerDeleteDialog`; no lo reemplaces por un wrapper de `shared/DeleteDialog`.
- **PageHeader**: implementa el encabezado directamente con `Box` y `Typography`, siguiendo `TalleresPageHeader`; no lo reemplaces por un wrapper de `shared/CrudPageHeader`.

Usa las mismas dependencias y componentes compartidos que usa el archivo de Talleres correspondiente. Conserva utilidades necesarias para campos específicos de la entidad, como formateadores de fechas o montos, sin cambiar la estructura base.

## 5. Página

- Crea `src/pages/<modulo>/<Entidades>.tsx`.
- Compón el hook, los filtros en el cliente, Message, Table, FormDialog, DeleteDialog y PageHeader, como en `Talleres.tsx`.
- Calcula la lista filtrada y cada conjunto de opciones para los filtros con `useMemo` a partir de la lista del hook; pásalos como props a los componentes, como en `Talleres.tsx`.
- No agregues paginador.

## 6. Rutas y navegación

- Agrega la ruta en `ROUTE_PATHS` dentro de `src/config/routes.ts`. Revisa también la etiqueta de la ruta para breadcrumbs.
- Registra la página en `src/App.tsx` con `React.lazy`.
- Agrega la entrada de menú en `src/components/menus/LeftSidebar.tsx`.

## 7. Tests

- Crea `tests/hooks/use<Entidades>Crud.test.ts` con pocos casos enfocados: carga ordenada, alta con mensaje de éxito y baja por destino. Usa `vi.fn` y el servicio mockeado, como en `tests/hooks/useTalleresCrud.test.ts`.
- Ejecuta `npx vitest run tests/hooks/use<Entidades>Crud.test.ts`.

## Validación final

- Ejecuta la comprobación de tipos disponible y comunica cualquier error, distinguiendo los anteriores de los introducidos por el cambio.
- `npm run build` debe completar.
- No borres `useCrudResource` ni `ApiCrudService`: otros CRUD (marcas, modelos, mantenciones) todavía los usan.
