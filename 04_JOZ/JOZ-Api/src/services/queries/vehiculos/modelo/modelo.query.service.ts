import { ModeloDto } from "../../../../dtos/vehiculos/modelo/modelo.dto";
import { ModeloQueryRepository } from "../../../../repositories/queries/vehiculos/modelo/modelo.query.repository";
import { TipoVehiculoQueryService } from "../../../../services/queries/vehiculos/tipoVehiculo/tipoVehiculo.query.service";

export class ModeloQueryService {
  private modeloQueryRepository: ModeloQueryRepository;
  private tipoVehiculoQueryService: TipoVehiculoQueryService;

  constructor(modeloQueryRepository?: ModeloQueryRepository, tipoVehiculoQueryService?: TipoVehiculoQueryService) {
    this.modeloQueryRepository = modeloQueryRepository ?? new ModeloQueryRepository();
    this.tipoVehiculoQueryService = tipoVehiculoQueryService ?? new TipoVehiculoQueryService();
  }

  public async obtenerModelos(): Promise<ModeloDto[]> {
    const modelos = await this.modeloQueryRepository.obtenerModelos();
    return await Promise.all(modelos.map((m) => this.mapModelo(m)));
  }

  public async obtenerModelo(id: number): Promise<ModeloDto | null> {
    const modelo = await this.modeloQueryRepository.obtenerModelo(id);

    if (!modelo) {
      return null;
    }

    return await this.mapModelo(modelo);
  }

  private async mapModelo(record: any): Promise<ModeloDto> {
    const tipoVehiculo = await this.tipoVehiculoQueryService.obtenerTipoVehiculo(record.IdTipoVehiculo);

    return {
      Id: record.Id,
      IdTipoVehiculo: record.IdTipoVehiculo,
      TipoVehiculo: tipoVehiculo ? { Tipo: tipoVehiculo.Tipo, Descripcion: tipoVehiculo.Descripcion } : undefined,
      Modelo: record.Modelo,
      Descripcion: record.Descripcion,
    };
  }
}
