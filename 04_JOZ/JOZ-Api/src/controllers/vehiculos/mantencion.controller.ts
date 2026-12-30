import { Request, Response } from "express";
import type { Respuesta } from "../../dtos/utils/respuesta.dto";
import { respuestaError, respuestaOk } from "../../dtos/utils/respuesta.dto";
import { MantencionDto } from "../../dtos/vehiculos/mantencion/mantencion.dto";
import { MantencionCreateRequestDto } from "../../dtos/vehiculos/mantencion/mantencionCreateRequest.dto";
import { MantencionCreateResponseDto } from "../../dtos/vehiculos/mantencion/mantencionCreateResponse.dto";
import { MantencionUpdateRequestDto } from "../../dtos/vehiculos/mantencion/mantencionUpdateRequest.dto";
import { MantencionUpdateResponseDto } from "../../dtos/vehiculos/mantencion/mantencionUpdateResponse.dto";
import { errorMiddleware } from "../../middleware/error.middleware";
import { MantencionCommandService } from "../../services/commands/vehiculos/mantencion/mantencion.command.service";
import { MantencionQueryService } from "../../services/queries/vehiculos/mantencion/mantencion.query.service";
import { boletasMaxFiles } from "../../middleware/mantencion-upload.middleware";
import { ObtenerIdUsuarioDesdeLocals } from "../../utils/auth.util";
import { obtenerRutaBoleta, parseBoletaPaths } from "../../utils/boleta-storage.util";
import { NormalizaBody } from "../../utils/util";
import { ValidataEstructuraCreateBody } from "./validators/mantencionCreate.validator";
import { ValidataEstructuraUpdateBody } from "./validators/mantencionUpdate.validator";

function normalizarCamposMultipart<T extends object>(body: T) {
  const fields = body as Record<string, unknown>;

  for (const field of ["IdVehiculo", "IdTaller", "MontoTotal", "Kilometraje", "IdUsuario"] as const) {
    const value = fields[field];
    if (typeof value !== "string") {
      continue;
    }

    if (value.trim() === "") {
      if (field === "Kilometraje") {
        fields[field] = null;
      } else {
        delete fields[field];
      }
      continue;
    }

    fields[field] = Number(value);
  }

  const boletasEliminadas = fields.BoletasEliminadas;
  if (typeof boletasEliminadas === "string") {
    fields.BoletasEliminadas = [boletasEliminadas];
  }
}

export class MantencionController {
  private mantencionQueryService: MantencionQueryService;
  private mantencionCommandService: MantencionCommandService;

  constructor(mantencionCommandService: MantencionCommandService, mantencionQueryService: MantencionQueryService) {
    this.mantencionCommandService = mantencionCommandService;
    this.mantencionQueryService = mantencionQueryService;
  }

  public obtenerConfiguracionBoletas(_: Request, res: Response<Respuesta<{ MaxFiles: number }>>): Response<Respuesta<{ MaxFiles: number }>> {
    return res.status(200).json(respuestaOk({ MaxFiles: boletasMaxFiles }));
  }

  public async obtenerTodos(_: Request, res: Response<Respuesta<MantencionDto[]>>): Promise<Response<Respuesta<MantencionDto[]>>> {
    const items = await this.mantencionQueryService.obtenerMantenciones();

    if (items.length === 0) {
      return res.status(404).json(respuestaError<MantencionDto[]>("No se encontraron mantenciones"));
    }

    return res.status(200).json(respuestaOk<MantencionDto[]>(items));
  }

  public async obtenerPorId(req: Request, res: Response<Respuesta<MantencionDto>>): Promise<Response<Respuesta<MantencionDto>>> {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json(respuestaError<MantencionDto>("ID inválido"));
    }

    const found = await this.mantencionQueryService.obtenerMantencion(id);
    if (!found) {
      return res.status(404).json(respuestaError<MantencionDto>("Mantención no encontrada"));
    }

    return res.status(200).json(respuestaOk<MantencionDto>(found));
  }

  public async obtenerBoleta(req: Request<{ id: string; fileName: string }>, res: Response): Promise<void | Response> {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json(respuestaError("ID inválido"));
    }

    const mantencion = await this.mantencionQueryService.obtenerMantencion(id);
    const archivo = mantencion && parseBoletaPaths(mantencion.Boleta).find((filePath) => filePath.split(/[\\/]/).pop() === req.params.fileName);
    if (!archivo) {
      return res.status(404).json(respuestaError("Archivo no encontrado"));
    }

    return res.sendFile(obtenerRutaBoleta(archivo));
  }

  public async crear(req: Request<{}, {}, MantencionCreateRequestDto>, res: Response<Respuesta<MantencionCreateResponseDto>>): Promise<Response<Respuesta<MantencionCreateResponseDto>>> {
    try {
      normalizarCamposMultipart(req.body);
      NormalizaBody(req.body);
      const validation = ValidataEstructuraCreateBody(req.body);

      if (!validation.valid) {
        return res.status(400).json(respuestaError<MantencionCreateResponseDto>(validation.errors?.join("; ") ?? "Body inválido"));
      }

      const idUsuario = ObtenerIdUsuarioDesdeLocals(res);

      if (!idUsuario) {
        return res.status(401).json(respuestaError<MantencionCreateResponseDto>("IdUsuario no presente en token"));
      }

      const files = Array.isArray(req.files) ? req.files : [];
      const created = files.length ? await this.mantencionCommandService.crearMantencion(req.body, idUsuario, files) : await this.mantencionCommandService.crearMantencion(req.body, idUsuario);
      return res.status(201).json(respuestaOk<MantencionCreateResponseDto>(created));
    } catch (err: any) {
      if (err.message === "IdUsuario no es válido" || err.message === "IdVehiculo no es válido" || err.message === "IdTaller no es válido") {
        return res.status(404).json(respuestaError<MantencionCreateResponseDto>(err.message));
      }

      errorMiddleware(err, req, res, () => {}, true);
      return res.status(500).json(respuestaError<MantencionCreateResponseDto>("ERROR CATCH: " + (err?.message ?? "error interno")));
    }
  }

  public async actualizar(req: Request<{ id: string }, {}, MantencionUpdateRequestDto>, res: Response<Respuesta<MantencionUpdateResponseDto>>): Promise<Response<Respuesta<MantencionUpdateResponseDto>>> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json(respuestaError<MantencionUpdateResponseDto>("ID inválido"));
      }
      if (req.body == null) {
        return res.status(400).json(respuestaError<MantencionUpdateResponseDto>("No existen datos para actualizar"));
      }

      normalizarCamposMultipart(req.body);
      NormalizaBody(req.body);
      const validation = ValidataEstructuraUpdateBody(req.body);
      if (!validation.valid) {
        return res.status(400).json(respuestaError<MantencionUpdateResponseDto>(validation.errors?.join("; ") ?? "Body inválido"));
      }

      const files = Array.isArray(req.files) ? req.files : [];
      const updated = await this.mantencionCommandService.actualizarMantencion(id, req.body, files);
      return res.status(200).json(respuestaOk<MantencionUpdateResponseDto>(updated));
    } catch (err: any) {
      if (err.message === "Mantención no encontrada" || err.message === "IdVehiculo no es válido" || err.message === "IdTaller no es válido") {
        return res.status(404).json(respuestaError<MantencionUpdateResponseDto>(err.message));
      }

      errorMiddleware(err, req, res, () => {}, true);
      return res.status(500).json(respuestaError<MantencionUpdateResponseDto>("ERROR CATCH: " + (err?.message ?? "error interno")));
    }
  }

  public async eliminar(req: Request, res: Response<Respuesta<string>>): Promise<Response<Respuesta<string>>> {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json(respuestaError<string>("ID inválido"));
      }

      const deleted = await this.mantencionCommandService.eliminarMantencion(id);
      return res.status(200).json(respuestaOk<string>(deleted));
    } catch (err: any) {
      if (err.message === "Mantención no encontrada") {
        return res.status(404).json(respuestaError<string>(err.message));
      }

      errorMiddleware(err, req, res, () => {}, true);
      return res.status(500).json(respuestaError<string>("ERROR CATCH: " + (err?.message ?? "error interno")));
    }
  }
}
