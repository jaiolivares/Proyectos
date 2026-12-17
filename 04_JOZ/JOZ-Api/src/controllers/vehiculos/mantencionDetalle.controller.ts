import { Request, Response } from "express";
import type { Respuesta } from "../../dtos/utils/respuesta.dto";
import { respuestaError, respuestaOk } from "../../dtos/utils/respuesta.dto";
import { MantencionDetalleDto } from "../../dtos/vehiculos/mantencionDetalle/mantencionDetalle.dto";
import { MantencionDetalleCreateRequestDto } from "../../dtos/vehiculos/mantencionDetalle/mantencionDetalleCreateRequest.dto";
import { MantencionDetalleCreateResponseDto } from "../../dtos/vehiculos/mantencionDetalle/mantencionDetalleCreateResponse.dto";
import { MantencionDetalleUpdateRequestDto } from "../../dtos/vehiculos/mantencionDetalle/mantencionDetalleUpdateRequest.dto";
import { MantencionDetalleUpdateResponseDto } from "../../dtos/vehiculos/mantencionDetalle/mantencionDetalleUpdateResponse.dto";
import { errorMiddleware } from "../../middleware/error.middleware";
import { MantencionDetalleCommandService } from "../../services/commands/vehiculos/mantencionDetalle/mantencionDetalle.command.service";
import { MantencionDetalleQueryService } from "../../services/queries/vehiculos/mantencionDetalle/mantencionDetalle.query.service";
import { NormalizaBody } from "../../utils/util";
import { ValidataEstructuraCreateBody } from "./validators/mantencionDetalleCreate.validator";
import { ValidataEstructuraUpdateBody } from "./validators/mantencionDetalleUpdate.validator";

export class MantencionDetalleController {
  private mantencionDetalleQueryService: MantencionDetalleQueryService;
  private mantencionDetalleCommandService: MantencionDetalleCommandService;

  constructor(mantencionDetalleCommandService: MantencionDetalleCommandService, mantencionDetalleQueryService: MantencionDetalleQueryService) {
    this.mantencionDetalleCommandService = mantencionDetalleCommandService;
    this.mantencionDetalleQueryService = mantencionDetalleQueryService;
  }

  public async obtenerTodos(req: Request, res: Response<Respuesta<MantencionDetalleDto[]>>): Promise<Response<Respuesta<MantencionDetalleDto[]>>> {
    const parametro = req.query.idMantencion;
    if (parametro !== undefined && (typeof parametro !== "string" || !/^[1-9]\d*$/.test(parametro) || !Number.isSafeInteger(Number(parametro)))) {
      return res.status(400).json(respuestaError<MantencionDetalleDto[]>("IdMantencion inválido"));
    }

    const idMantencion = parametro === undefined ? undefined : Number(parametro);
    const items = await this.mantencionDetalleQueryService.obtenerMantencionDetalles(idMantencion);

    if (items.length === 0) {
      return res.status(404).json(respuestaError<MantencionDetalleDto[]>("No se encontraron detalles de mantención"));
    }

    return res.status(200).json(respuestaOk<MantencionDetalleDto[]>(items));
  }

  public async obtenerPorId(req: Request, res: Response<Respuesta<MantencionDetalleDto>>): Promise<Response<Respuesta<MantencionDetalleDto>>> {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json(respuestaError<MantencionDetalleDto>("ID inválido"));
    }

    const found = await this.mantencionDetalleQueryService.obtenerMantencionDetalle(id);
    if (!found) {
      return res.status(404).json(respuestaError<MantencionDetalleDto>("Detalle de mantención no encontrado"));
    }

    return res.status(200).json(respuestaOk<MantencionDetalleDto>(found));
  }

  public async crear(req: Request<{}, {}, MantencionDetalleCreateRequestDto>, res: Response<Respuesta<MantencionDetalleCreateResponseDto>>): Promise<Response<Respuesta<MantencionDetalleCreateResponseDto>>> {
    try {
      NormalizaBody(req.body);

      const validation = ValidataEstructuraCreateBody(req.body);
      if (!validation.valid) {
        return res.status(400).json(respuestaError<MantencionDetalleCreateResponseDto>(validation.errors?.join("; ") ?? "Body inválido"));
      }

      const created = await this.mantencionDetalleCommandService.crearMantencionDetalle(req.body);
      return res.status(201).json(respuestaOk<MantencionDetalleCreateResponseDto>(created));
    } catch (err: any) {
      if (err.message === "IdMantencion no es válido") {
        return res.status(404).json(respuestaError<MantencionDetalleCreateResponseDto>(err.message));
      }

      errorMiddleware(err, req, res, () => {}, true);
      return res.status(500).json(respuestaError<MantencionDetalleCreateResponseDto>("ERROR CATCH: " + (err?.message ?? "error interno")));
    }
  }

  public async actualizar(req: Request<{ id: string }, {}, MantencionDetalleUpdateRequestDto>, res: Response<Respuesta<MantencionDetalleUpdateResponseDto>>): Promise<Response<Respuesta<MantencionDetalleUpdateResponseDto>>> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json(respuestaError<MantencionDetalleUpdateResponseDto>("ID inválido"));
      }

      if (req.body == null) {
        return res.status(400).json(respuestaError<MantencionDetalleUpdateResponseDto>("No existen datos para actualizar"));
      }

      NormalizaBody(req.body);

      const validation = ValidataEstructuraUpdateBody(req.body);
      if (!validation.valid) {
        return res.status(400).json(respuestaError<MantencionDetalleUpdateResponseDto>(validation.errors?.join("; ") ?? "Body inválido"));
      }

      const updated = await this.mantencionDetalleCommandService.actualizarMantencionDetalle(id, req.body);
      return res.status(200).json(respuestaOk<MantencionDetalleUpdateResponseDto>(updated));
    } catch (err: any) {
      if (err.message === "MantencionDetalle no encontrado" || err.message === "IdMantencion no es válido") {
        return res.status(404).json(respuestaError<MantencionDetalleUpdateResponseDto>(err.message));
      }

      errorMiddleware(err, req, res, () => {}, true);
      return res.status(500).json(respuestaError<MantencionDetalleUpdateResponseDto>("ERROR CATCH: " + (err?.message ?? "error interno")));
    }
  }

  public async eliminar(req: Request, res: Response<Respuesta<string>>): Promise<Response<Respuesta<string>>> {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json(respuestaError<string>("ID inválido"));
      }

      const deleted = await this.mantencionDetalleCommandService.eliminarMantencionDetalle(id);
      return res.status(200).json(respuestaOk<string>(deleted));
    } catch (err: any) {
      if (err.message === "MantencionDetalle no encontrado") {
        return res.status(404).json(respuestaError<string>(err.message));
      }

      errorMiddleware(err, req, res, () => {}, true);
      return res.status(500).json(respuestaError<string>("ERROR CATCH: " + (err?.message ?? "error interno")));
    }
  }
}
