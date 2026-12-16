import { TipoVehiculoDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculo.dto";
import { TipoVehiculoModel } from "../../../../models/vehiculos/tipoVehiculo.model";
import { TipoVehiculoQueryRepository } from "../../../../repositories/queries/vehiculos/tipoVehiculo/tipoVehiculo.query.repository";

export class TipoVehiculoQueryService {
  private tipoVehiculoQueryRepository: TipoVehiculoQueryRepository;

  constructor(tipoVehiculoQueryRepository?: TipoVehiculoQueryRepository) {
    this.tipoVehiculoQueryRepository = tipoVehiculoQueryRepository ?? new TipoVehiculoQueryRepository();
  }

  public async obtenerTiposVehiculo(): Promise<TipoVehiculoDto[]> {
    const tipos = await this.tipoVehiculoQueryRepository.obtenerTiposVehiculo();
    return tipos.map((tipo) => this.mapTipoVehiculo(tipo));
  }

  public async obtenerTipoVehiculo(id: number): Promise<TipoVehiculoDto | null> {
    const tipoVehiculo = await this.tipoVehiculoQueryRepository.obtenerTipoVehiculo(id);

    if (!tipoVehiculo) {
      return null;
    }

    return this.mapTipoVehiculo(tipoVehiculo);
  }

  private mapTipoVehiculo(record: TipoVehiculoModel): TipoVehiculoDto {
    return {
      Id: record.Id,
      Tipo: record.Tipo,
      Descripcion: record.Descripcion,
    };
  }
}
