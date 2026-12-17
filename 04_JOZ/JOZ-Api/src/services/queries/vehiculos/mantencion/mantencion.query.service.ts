import { MantencionDto } from "../../../../dtos/vehiculos/mantencion/mantencion.dto";
import { MantencionQueryRepository } from "../../../../repositories/queries/vehiculos/mantencion/mantencion.query.repository";
import { TallerQueryService } from "../../../../services/queries/vehiculos/taller/taller.query.service";
import { VehiculoQueryService } from "../../../../services/queries/vehiculos/vehiculo/vehiculo.query.service";

export class MantencionQueryService {
  private mantencionQueryRepository: MantencionQueryRepository;
  private vehiculoQueryService: VehiculoQueryService;
  private tallerQueryService: TallerQueryService;

  constructor(mantencionQueryRepository?: MantencionQueryRepository) {
    this.mantencionQueryRepository = mantencionQueryRepository ?? new MantencionQueryRepository();
    this.vehiculoQueryService = new VehiculoQueryService();
    this.tallerQueryService = new TallerQueryService();
  }

  public async obtenerMantenciones(): Promise<MantencionDto[]> {
    const mantenciones = await this.mantencionQueryRepository.obtenerMantenciones();
    return Promise.all(mantenciones.map((m) => this.mapMantencion(m)));
  }

  public async obtenerMantencion(id: number): Promise<MantencionDto | null> {
    const mantencion = await this.mantencionQueryRepository.obtenerMantencion(id);

    if (!mantencion) {
      return null;
    }

    return await this.mapMantencion(mantencion);
  }

  private async mapMantencion(record: any): Promise<MantencionDto> {
    const vehiculo = await this.vehiculoQueryService.obtenerVehiculo(record.IdVehiculo);
    const taller = await this.tallerQueryService.obtenerTaller(record.IdTaller);

    return {
      Id: record.Id,
      IdVehiculo: record.IdVehiculo,
      Vehiculo: vehiculo ? { Id: vehiculo.Id, IdMarcaModeloVehiculo: vehiculo.IdMarcaModeloVehiculo, Marca: vehiculo.Marca?.Marca ?? "", Modelo: vehiculo.Modelo?.Modelo ?? "" } : undefined,
      Fecha: record.Fecha,
      IdTaller: record.IdTaller,
      Taller: taller ? { Id: taller.Id, Nombre: taller.Nombre } : undefined,
      Servicio: record.Servicio,
      MontoTotal: record.MontoTotal,
      Kilometraje: record.Kilometraje,
      Boleta: record.Boleta ?? null,
      IdUsuarioCreacion: record.IdUsuarioCreacion,
    };
  }
}
