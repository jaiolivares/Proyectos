import { MantencionCreateRequestDto } from "../../../../dtos/vehiculos/mantencion/mantencionCreateRequest.dto";
import { MantencionCreateResponseDto } from "../../../../dtos/vehiculos/mantencion/mantencionCreateResponse.dto";
import { MantencionUpdateRequestDto } from "../../../../dtos/vehiculos/mantencion/mantencionUpdateRequest.dto";
import { MantencionUpdateResponseDto } from "../../../../dtos/vehiculos/mantencion/mantencionUpdateResponse.dto";
import { MantencionCommandRepository } from "../../../../repositories/commands/vehiculos/mantencion/mantencion.command.repository";
import { eliminarBoletas, guardarBoletas, parseBoletaPaths, serializeBoletaPaths } from "../../../../utils/boleta-storage.util";
import { MantencionQueryService } from "../../../queries/vehiculos/mantencion/mantencion.query.service";
import { TallerQueryService } from "../../../queries/vehiculos/taller/taller.query.service";
import { VehiculoQueryService } from "../../../queries/vehiculos/vehiculo/vehiculo.query.service";

export class MantencionCommandService {
  private mantencionCommandRepository: MantencionCommandRepository;
  private mantencionQueryService: MantencionQueryService;
  private vehiculoQueryService: VehiculoQueryService;
  private tallerQueryService: TallerQueryService;

  constructor(mantencionCommandRepository?: MantencionCommandRepository, mantencionQueryService?: MantencionQueryService, vehiculoQueryService?: VehiculoQueryService, tallerQueryService?: TallerQueryService) {
    this.mantencionCommandRepository = mantencionCommandRepository ?? new MantencionCommandRepository();
    this.mantencionQueryService = mantencionQueryService ?? new MantencionQueryService();
    this.vehiculoQueryService = vehiculoQueryService ?? new VehiculoQueryService();
    this.tallerQueryService = tallerQueryService ?? new TallerQueryService();
  }

  public async crearMantencion(req: MantencionCreateRequestDto, idUsuario: number, files: Express.Multer.File[] = []): Promise<MantencionCreateResponseDto> {
    if (!idUsuario) {
      throw new Error("IdUsuario no es válido");
    }

    const idVehiculo = req.IdVehiculo;
    const vehiculo = await this.vehiculoQueryService.obtenerVehiculo(idVehiculo);
    if (!vehiculo) {
      throw new Error("IdVehiculo no es válido");
    }

    const idTaller = req.IdTaller;
    const taller = await this.tallerQueryService.obtenerTaller(idTaller);
    if (!taller) {
      throw new Error("IdTaller no es válido");
    }

    const created = await this.mantencionCommandRepository.crearMantencion(req, idUsuario);
    let boletas: string[] = [];

    try {
      boletas = await guardarBoletas(created.Id, files);
      if (boletas.length) {
        Object.assign(created, await this.mantencionCommandRepository.actualizarMantencion(created.Id, { ...req, Boleta: serializeBoletaPaths(boletas) }));
      }
    } catch (error) {
      await eliminarBoletas(boletas);
      await this.mantencionCommandRepository.eliminarMantencion(created.Id);
      throw error;
    }

    return {
      Id: created.Id,
      IdVehiculo: created.IdVehiculo,
      Fecha: created.Fecha,
      IdTaller: created.IdTaller,
      Servicio: created.Servicio,
      MontoTotal: created.MontoTotal,
      Kilometraje: created.Kilometraje,
      Boleta: created.Boleta,
      IdUsuarioCreacion: created.IdUsuarioCreacion,
    } as MantencionCreateResponseDto;
  }

  public async actualizarMantencion(id: number, req: MantencionUpdateRequestDto, files: Express.Multer.File[] = []): Promise<MantencionUpdateResponseDto> {
    const existent = await this.mantencionQueryService.obtenerMantencion(id);
    if (!existent) {
      throw new Error("Mantención no encontrada");
    }

    const idVehiculo = req.IdVehiculo;
    const vehiculo = await this.vehiculoQueryService.obtenerVehiculo(idVehiculo);
    if (!vehiculo) {
      throw new Error("IdVehiculo no es válido");
    }

    const idTaller = req.IdTaller;
    const taller = await this.tallerQueryService.obtenerTaller(idTaller);
    if (!taller) {
      throw new Error("IdTaller no es válido");
    }

    const nuevasBoletas = await guardarBoletas(id, files);
    const boletasExistentes = parseBoletaPaths(existent.Boleta);
    const nombresEliminados = new Set(req.BoletasEliminadas ?? []);
    const boletasEliminadas = boletasExistentes.filter((filePath) => nombresEliminados.has(filePath.split(/[\\/]/).pop() ?? ""));
    const boletasActualizadas = serializeBoletaPaths([
      ...boletasExistentes.filter((filePath) => !nombresEliminados.has(filePath.split(/[\\/]/).pop() ?? "")),
      ...nuevasBoletas,
    ]);
    let updated;

    try {
      const { BoletasEliminadas: _, ...updateData } = req;
      updated = await this.mantencionCommandRepository.actualizarMantencion(id, {
        ...updateData,
        ...(nuevasBoletas.length || boletasEliminadas.length ? { Boleta: boletasActualizadas } : {}),
      });
    } catch (error) {
      await eliminarBoletas(nuevasBoletas);
      throw error;
    }

    if (boletasEliminadas.length) {
      await eliminarBoletas(boletasEliminadas);
    }

    return {
      Id: updated.Id,
      IdVehiculo: updated.IdVehiculo,
      Fecha: updated.Fecha,
      IdTaller: updated.IdTaller,
      Servicio: updated.Servicio,
      MontoTotal: updated.MontoTotal,
      Kilometraje: updated.Kilometraje,
      Boleta: updated.Boleta,
      IdUsuarioCreacion: updated.IdUsuarioCreacion,
    } as MantencionUpdateResponseDto;
  }

  public async eliminarMantencion(id: number): Promise<string> {
    const existent = await this.mantencionQueryService.obtenerMantencion(id);
    if (!existent) {
      throw new Error("Mantención no encontrada");
    }

    const deleted = await this.mantencionCommandRepository.eliminarMantencion(id);
    await eliminarBoletas(parseBoletaPaths(existent.Boleta));
    return deleted;
  }
}
