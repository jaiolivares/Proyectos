import { MantencionDetalleDto } from "../../../../dtos/vehiculos/mantencionDetalle/mantencionDetalle.dto";
import { MantencionDetalleQueryRepository } from "../../../../repositories/queries/vehiculos/mantencionDetalle/mantencionDetalle.query.repository";
import { MantencionQueryService } from "../../../../services/queries/vehiculos/mantencion/mantencion.query.service";

export class MantencionDetalleQueryService {
  private mantencionDetalleQueryRepository: MantencionDetalleQueryRepository;
  private mantencionQueryService: MantencionQueryService;

  constructor(mantencionDetalleQueryRepository?: MantencionDetalleQueryRepository) {
    this.mantencionDetalleQueryRepository = mantencionDetalleQueryRepository ?? new MantencionDetalleQueryRepository();
    this.mantencionQueryService = new MantencionQueryService();
  }

  public async obtenerMantencionDetalles(): Promise<MantencionDetalleDto[]> {
    const mantencionDetalles = await this.mantencionDetalleQueryRepository.obtenerMantencionDetalles();
    return Promise.all(mantencionDetalles.map((v) => this.mapMantencionDetalle(v)));
  }

  public async obtenerMantencionDetalle(id: number): Promise<MantencionDetalleDto | null> {
    const mantencionDetalle = await this.mantencionDetalleQueryRepository.obtenerMantencionDetalle(id);

    if (!mantencionDetalle) {
      return null;
    }

    return await this.mapMantencionDetalle(mantencionDetalle);
  }

  private async mapMantencionDetalle(record: any): Promise<MantencionDetalleDto> {
    const mantencion = await this.mantencionQueryService.obtenerMantencion(record.IdMantencion);

    return {
      Id: record.Id,
      IdMantencion: record.IdMantencion,
      Mantencion: mantencion ?? undefined,
      Producto: record.Producto,
      DetalleProducto: record.DetalleProducto,
      Monto: record.Monto,
    };
  }
}
