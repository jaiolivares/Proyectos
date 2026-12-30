import "dotenv/config";
import multer from "multer";

const mimeTypesPermitidos = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const limiteConfigurado = Number(process.env.BOLETAS_MAX_FILES);

export const boletasMaxFiles = Number.isInteger(limiteConfigurado) && limiteConfigurado > 0 ? limiteConfigurado : 10;

export const mantencionUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: boletasMaxFiles,
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (mimeTypesPermitidos.has(file.mimetype)) {
      callback(null, true);
      return;
    }

    callback(new Error("Solo se permiten archivos PDF, JPG, PNG o WEBP"));
  },
});
