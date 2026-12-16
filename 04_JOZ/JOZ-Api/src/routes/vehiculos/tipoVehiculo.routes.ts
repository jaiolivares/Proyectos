import { ErrorRequestHandler, Router } from "express";
import { TipoVehiculoController } from "../../controllers/vehiculos/tipoVehiculo.controller";
import { TipoVehiculoCommandService } from "../../services/commands/vehiculos/tipoVehiculo/tipoVehiculo.command.service";
import { TipoVehiculoQueryService } from "../../services/queries/vehiculos/tipoVehiculo/tipoVehiculo.query.service";
import { createRateLimiter } from "../../utils/rateLimiter";

const router = Router();
const controller = new TipoVehiculoController(new TipoVehiculoCommandService(), new TipoVehiculoQueryService());
const rateLimiter = createRateLimiter();

router.get("/obtenerTodos", rateLimiter, controller.obtenerTodos.bind(controller));
router.get("/obtenerPorId/:id", rateLimiter, controller.obtenerPorId.bind(controller));
router.post("/crear", rateLimiter, controller.crear.bind(controller));
router.patch("/actualizar/:id", rateLimiter, controller.actualizar.bind(controller));
router.delete("/eliminar/:id", rateLimiter, controller.eliminar.bind(controller));

const ocultarErrorInterno: ErrorRequestHandler = (err, _req, _res, next) => {
  console.error(err);
  next(new Error("Error interno"));
};
router.use(ocultarErrorInterno);

export default router;
