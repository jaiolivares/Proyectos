import { Request, Response } from "express";
import { respuestaError, respuestaOk } from "../../dtos/utils/respuesta.dto";
import { TipoVehiculoCreateRequestDto } from "../../dtos/vehiculos/tipoVehiculo/tipoVehiculoCreateRequest.dto";
import { TipoVehiculoUpdateRequestDto } from "../../dtos/vehiculos/tipoVehiculo/tipoVehiculoUpdateRequest.dto";
import { TipoVehiculoCommandService } from "../../services/commands/vehiculos/tipoVehiculo/tipoVehiculo.command.service";
import { TipoVehiculoQueryService } from "../../services/queries/vehiculos/tipoVehiculo/tipoVehiculo.query.service";
import { validarTipoVehiculo } from "./validators/tipoVehiculo.validator";

function normalizarTextos(body: unknown): void {
  if (!body || typeof body !== "object" || Array.isArray(body)) return;
  const data = body as Record<string, unknown>;
  for (const key of ["Tipo", "Descripcion"]) {
    if (typeof data[key] === "string") data[key] = data[key].trim();
  }
}

function obtenerId(req: Request): number | null {
  const id = Number(req.params.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export class TipoVehiculoController {
  constructor(
    private tipoVehiculoCommandService: TipoVehiculoCommandService,
    private tipoVehiculoQueryService: TipoVehiculoQueryService,
  ) {}

  public async obtenerTodos(_: Request, res: Response) {
    const items = await this.tipoVehiculoQueryService.obtenerTiposVehiculo();
    if (!items.length) return res.status(404).json(respuestaError("No se encontraron tipos de vehículo"));
    return res.status(200).json(respuestaOk(items));
  }

  public async obtenerPorId(req: Request, res: Response) {
    const id = obtenerId(req);
    if (id === null) return res.status(400).json(respuestaError("ID inválido"));
    const item = await this.tipoVehiculoQueryService.obtenerTipoVehiculo(id);
    if (!item) return res.status(404).json(respuestaError("Tipo de vehículo no encontrado"));
    return res.status(200).json(respuestaOk(item));
  }

  public async crear(req: Request<{}, {}, TipoVehiculoCreateRequestDto>, res: Response) {
    normalizarTextos(req.body);
    const validation = validarTipoVehiculo(req.body, false);
    if (!validation.valid) return res.status(400).json(respuestaError(validation.errors?.join("; ") ?? "Body inválido"));
    const created = await this.tipoVehiculoCommandService.crearTipoVehiculo(req.body);
    return res.status(201).json(respuestaOk(created));
  }

  public async actualizar(req: Request<{ id: string }, {}, TipoVehiculoUpdateRequestDto>, res: Response) {
    const id = obtenerId(req);
    if (id === null) return res.status(400).json(respuestaError("ID inválido"));
    normalizarTextos(req.body);
    const validation = validarTipoVehiculo(req.body, true);
    if (!validation.valid) return res.status(400).json(respuestaError(validation.errors?.join("; ") ?? "Body inválido"));
    const updated = await this.tipoVehiculoCommandService.actualizarTipoVehiculo(id, req.body);
    if (!updated) return res.status(404).json(respuestaError("Tipo de vehículo no encontrado"));
    return res.status(200).json(respuestaOk(updated));
  }

  public async eliminar(req: Request, res: Response) {
    const id = obtenerId(req);
    if (id === null) return res.status(400).json(respuestaError("ID inválido"));
    const deleted = await this.tipoVehiculoCommandService.eliminarTipoVehiculo(id);
    if (deleted === null) return res.status(404).json(respuestaError("Tipo de vehículo no encontrado"));
    return res.status(200).json(respuestaOk(deleted));
  }
}
