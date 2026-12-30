# JOZ-Api

## Descripción
JOZ-Api es una API RESTful construida con Node.js, Express y TypeScript. Este proyecto está diseñado para manejar operaciones relacionadas con usuarios, incluyendo la creación, recuperación y actualización de datos de usuario.

## Estructura del Proyecto
El proyecto sigue una arquitectura modular, organizando el código en diferentes carpetas según su funcionalidad:

- **src/**: Contiene el código fuente de la aplicación.
  - **app.ts**: Punto de entrada de la aplicación.
  - **server.ts**: Inicia el servidor y configura la conexión.
  - **controllers/**: Controladores que manejan la lógica de las rutas.
  - **routes/**: Definición de las rutas de la API.
  - **services/**: Lógica de negocio relacionada con los usuarios.
  - **models/**: Modelos que definen la estructura de los datos.
  - **repositories/**: Interacción con la base de datos.
  - **middleware/**: Middleware para manejo de errores.
  - **config/**: Configuraciones de la aplicación.
  - **utils/**: Funciones utilitarias, como el registro de logs.
  - **dtos/**: Clases para la transferencia de datos.
  - **types/**: Definición de tipos personalizados.

- **tests/**: Contiene pruebas unitarias para asegurar la funcionalidad del código.

## Instalación
1. Clona el repositorio:
   ```
   git clone <URL_DEL_REPOSITORIO>
   ```
2. Navega al directorio del proyecto:
   ```
   cd JOZ-Api
   ```
3. Instala las dependencias (esto también genera el cliente de Prisma):
   ```
   npm install
   ```

## Uso
Para iniciar la aplicación en modo desarrollo, ejecuta:
```
npm run dev
```
El comando debe ejecutarse desde la carpeta `JOZ-Api`. La API estará disponible en `http://localhost:3000` (o el puerto configurado en las variables de entorno).

Para compilar y ejecutar la versión de producción:
```
npm run build
npm start
```

## Archivos de boletas

Los formularios de mantención admiten archivos PDF, JPG, PNG o WEBP de 10 MB cada uno. La API crea una carpeta por ID de mantención, guarda allí los archivos con nombres únicos y almacena sus rutas físicas en el campo `Boleta` como un arreglo JSON.

Configura la carpeta de almacenamiento con `BOLETAS_STORAGE_PATH` en `.env`. Si no se define, se utiliza `uploads/mantenciones` dentro de la carpeta de la API.
Configura `BOLETAS_MAX_FILES` para establecer la cantidad máxima de archivos por mantención. Si se omite o es inválida, el límite predeterminado es 10.

## Tipos de vehículo

Las rutas de `/api/tipoVehiculo` requieren un token Bearer:

| Método | Ruta | Operación |
| --- | --- | --- |
| GET | `/obtenerTodos` | Listar tipos; responde 404 si no hay registros. |
| GET | `/obtenerPorId/:id` | Consultar un tipo por ID. |
| POST | `/crear` | Crear un tipo. |
| PATCH | `/actualizar/:id` | Actualizar uno o más campos. |
| DELETE | `/eliminar/:id` | Eliminar un tipo. |

Para crear, envía `Tipo` (texto no vacío, hasta 20 caracteres) y `Descripcion` (texto, hasta 60 caracteres). En PATCH ambos campos son opcionales, pero se debe enviar al menos uno. Las respuestas usan `EjecucionCorrecta`, `Mensaje` y `Dato`.

## Detalles de mantención

`GET /api/mantencionDetalle/obtenerTodos` acepta el parámetro opcional `idMantencion` para devolver solo los detalles de esa mantención, por ejemplo `?idMantencion=1`. Sin el parámetro devuelve todos los detalles; un identificador inválido responde 400 y un resultado vacío responde 404.

## Pruebas
Para ejecutar las pruebas, utiliza el siguiente comando:
```
npm test
```

## Contribuciones
Las contribuciones son bienvenidas. Si deseas contribuir, por favor abre un issue o envía un pull request.

## Licencia
Este proyecto está bajo la Licencia MIT.