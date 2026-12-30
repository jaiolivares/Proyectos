import "dotenv/config";
import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

const storagePath = path.resolve(process.env.BOLETAS_STORAGE_PATH || path.join(process.cwd(), "uploads", "mantenciones"));

const extensionsByMimeType: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function obtenerNombreSeguro(originalName: string, extension: string) {
  const baseName = path.parse(path.basename(originalName)).name;
  const seguro = baseName
    .normalize("NFKC")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

  return `${seguro || "boleta"}${extension}`;
}

export function parseBoletaPaths(value?: string | null): string[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [value];
  } catch {
    return [value];
  }
}

export function serializeBoletaPaths(paths: string[]) {
  return paths.length ? JSON.stringify(paths) : null;
}

function validarRutaBoleta(filePath: string) {
  const resolvedPath = path.resolve(filePath);
  const relativePath = path.relative(storagePath, resolvedPath);
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error("La ruta del adjunto está fuera del directorio configurado");
  }

  return resolvedPath;
}

export function obtenerRutaBoleta(filePath: string) {
  return validarRutaBoleta(filePath);
}

export async function guardarBoletas(mantencionId: number, files: Express.Multer.File[] = []): Promise<string[]> {
  if (!files.length) {
    return [];
  }

  const mantencionPath = path.join(storagePath, String(mantencionId));
  await mkdir(mantencionPath, { recursive: true });
  const savedPaths: string[] = [];

  try {
    for (const file of files) {
      const extension = extensionsByMimeType[file.mimetype];
      if (!extension) {
        throw new Error(`Tipo de archivo no permitido: ${file.originalname}`);
      }

      const filePath = path.join(mantencionPath, `${randomUUID()}__${obtenerNombreSeguro(file.originalname, extension)}`);
      await writeFile(filePath, file.buffer, { flag: "wx" });
      savedPaths.push(filePath);
    }

    return savedPaths;
  } catch (error) {
    await eliminarBoletas(savedPaths);
    throw error;
  }
}

export async function eliminarBoletas(paths: string[]): Promise<void> {
  await Promise.all(
    paths.map(async (filePath) => {
      const resolvedPath = validarRutaBoleta(filePath);

      try {
        await unlink(resolvedPath);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
          throw error;
        }
      }
    }),
  );
}
