import { MarcaModeloVehiculoDto } from "../../../../dtos/vehiculos/marcaModeloVehiculo/marcaModeloVehiculo.dto";
import { MarcaModeloVehiculoQueryRepository } from "../../../../repositories/queries/vehiculos/marcaModeloVehiculo/marcaModeloVehiculo.query.repository";
import { MarcaQueryService } from "../../../../services/queries/vehiculos/marca/marca.query.service";
import { ModeloQueryService } from "../../../../services/queries/vehiculos/modelo/modelo.query.service";

export class MarcaModeloVehiculoQueryService {
  private marcaModeloVehiculoQueryRepository: MarcaModeloVehiculoQueryRepository;
  private marcaQueryService: MarcaQueryService;
  private modeloQueryService: ModeloQueryService;

  constructor(marcaModeloVehiculoQueryRepository?: MarcaModeloVehiculoQueryRepository, marcaQueryService?: MarcaQueryService, modeloQueryService?: ModeloQueryService) {
    this.marcaModeloVehiculoQueryRepository = marcaModeloVehiculoQueryRepository ?? new MarcaModeloVehiculoQueryRepository();
    this.marcaQueryService = marcaQueryService ?? new MarcaQueryService();
    this.modeloQueryService = modeloQueryService ?? new ModeloQueryService();
  }

  public async obtenerMarcaModeloVehiculos(): Promise<MarcaModeloVehiculoDto[]> {
    const marcaModeloVehiculos = await this.marcaModeloVehiculoQueryRepository.obtenerMarcaModeloVehiculos();
    return await Promise.all(marcaModeloVehiculos.map((asociacion) => this.mapMarcaModeloVehiculo(asociacion)));
  }

  public async obtenerMarcaModeloVehiculo(id: number): Promise<MarcaModeloVehiculoDto | null> {
    const marcaModeloVehiculo = await this.marcaModeloVehiculoQueryRepository.obtenerMarcaModeloVehiculo(id);

    if (!marcaModeloVehiculo) {
      return null;
    }

    return await this.mapMarcaModeloVehiculo(marcaModeloVehiculo);
  }

  private async mapMarcaModeloVehiculo(record: { Id: number; IdMarca: number; IdModelo: number }): Promise<MarcaModeloVehiculoDto> {
    const marca = await this.marcaQueryService.obtenerMarca(record.IdMarca);
    const modelo = await this.modeloQueryService.obtenerModelo(record.IdModelo);

    return {
      Id: record.Id,
      IdMarca: record.IdMarca,
      Marca: marca ? { Marca: marca.Marca, Descripcion: marca.Descripcion } : undefined,
      IdModelo: record.IdModelo,
      Modelo: modelo ? { Modelo: modelo.Modelo, Descripcion: modelo.Descripcion } : undefined,
    };
  }
}
