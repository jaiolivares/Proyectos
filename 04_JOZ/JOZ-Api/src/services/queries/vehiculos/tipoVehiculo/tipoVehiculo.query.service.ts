import { TipoVehiculoDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculo.dto";
import { TipoVehiculoQueryRepository } from "../../../../repositories/queries/vehiculos/tipoVehiculo/tipoVehiculo.query.repository";

export class TipoVehiculoQueryService {
  private tipoVehiculoQueryRepository: TipoVehiculoQueryRepository;

  constructor(tipoVehiculoQueryRepository?: TipoVehiculoQueryRepository) {
    this.tipoVehiculoQueryRepository = tipoVehiculoQueryRepository ?? new TipoVehiculoQueryRepository();
  }

  public async obtenerTipoVehiculo(id: number): Promise<TipoVehiculoDto | null> {
    const tipoVehiculo = await this.tipoVehiculoQueryRepository.obtenerTipoVehiculo(id);

    if (!tipoVehiculo) {
      return null;
    }

    return await this.mapTipoVehiculo(tipoVehiculo);
  }

  private async mapTipoVehiculo(record: any): Promise<TipoVehiculoDto> {
    return {
      Id: record.Id,
      Tipo: record.Tipo,
      Descripcion: record.Descripcion,
    };
  }
}
