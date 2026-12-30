import { Router } from "express";
import { MantencionController } from "../../controllers/vehiculos/mantencion.controller";
import { MantencionCommandService } from "../../services/commands/vehiculos/mantencion/mantencion.command.service";
import { MantencionQueryService } from "../../services/queries/vehiculos/mantencion/mantencion.query.service";
import { createRateLimiter } from "../../utils/rateLimiter";
import { boletasMaxFiles, mantencionUpload } from "../../middleware/mantencion-upload.middleware";

const router = Router();
const mantencionCommandService = new MantencionCommandService();
const mantencionQueryService = new MantencionQueryService();
const mantencionController = new MantencionController(mantencionCommandService, mantencionQueryService);
const rateLimiter = createRateLimiter();

router.get("/obtenerTodos", rateLimiter, mantencionController.obtenerTodos.bind(mantencionController));
router.get("/boletas/configuracion", rateLimiter, mantencionController.obtenerConfiguracionBoletas.bind(mantencionController));
router.get("/obtenerPorId/:id", rateLimiter, mantencionController.obtenerPorId.bind(mantencionController));
router.get("/:id/boletas/:fileName", mantencionController.obtenerBoleta.bind(mantencionController));
router.post("/crear", rateLimiter, mantencionUpload.array("Boletas", boletasMaxFiles), mantencionController.crear.bind(mantencionController));
router.patch("/actualizar/:id", rateLimiter, mantencionUpload.array("Boletas", boletasMaxFiles), mantencionController.actualizar.bind(mantencionController));
router.delete("/eliminar/:id", rateLimiter, mantencionController.eliminar.bind(mantencionController));

export default router;
