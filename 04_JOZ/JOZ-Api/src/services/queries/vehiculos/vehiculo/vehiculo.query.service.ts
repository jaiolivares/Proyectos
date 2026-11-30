import { VehiculoDto } from "../../../../dtos/vehiculos/vehiculo/vehiculo.dto";
import { VehiculoQueryRepository } from "../../../../repositories/queries/vehiculos/vehiculo/vehiculo.query.repository";
import { MarcaQueryService } from "../../../../services/queries/vehiculos/marca/marca.query.service";
import { MarcaModeloVehiculoQueryService } from "../../../../services/queries/vehiculos/marcaModeloVehiculo/marcaModeloVehiculo.query.service";
import { ModeloQueryService } from "../../../../services/queries/vehiculos/modelo/modelo.query.service";

export class VehiculoQueryService {
  private vehiculoQueryRepository: VehiculoQueryRepository;
  private marcaModeloVehiculoQueryService: MarcaModeloVehiculoQueryService;
  private marcaQueryService: MarcaQueryService;
  private modeloQueryService: ModeloQueryService;

  constructor(vehiculoQueryRepository?: VehiculoQueryRepository) {
    this.vehiculoQueryRepository = vehiculoQueryRepository ?? new VehiculoQueryRepository();
    this.marcaModeloVehiculoQueryService = new MarcaModeloVehiculoQueryService();
    this.marcaQueryService = new MarcaQueryService();
    this.modeloQueryService = new ModeloQueryService();
  }

  public async obtenerVehiculos(): Promise<VehiculoDto[]> {
    const vehiculos = await this.vehiculoQueryRepository.obtenerVehiculos();
    const mapped = await Promise.all(vehiculos.map((v) => this.mapVehiculo(v)));
    return mapped;
  }

  public async obtenerVehiculo(id: number): Promise<VehiculoDto | null> {
    const vehiculo = await this.vehiculoQueryRepository.obtenerVehiculo(id);

    if (!vehiculo) {
      return null;
    }

    return this.mapVehiculo(vehiculo);
  }

  private async mapVehiculo(record: any): Promise<VehiculoDto> {
    const marcaModelo = await this.marcaModeloVehiculoQueryService.obtenerMarcaModeloVehiculo(record.IdMarcaModeloVehiculo);
    const marca = marcaModelo ? await this.marcaQueryService.obtenerMarca(marcaModelo.IdMarca) : null;
    const modelo = marcaModelo ? await this.modeloQueryService.obtenerModelo(marcaModelo.IdModelo) : null;

    return {
      Id: record.Id,
      IdMarcaModeloVehiculo: record.IdMarcaModeloVehiculo,
      Marca: marca ? { Marca: marca.Marca, Descripcion: marca.Descripcion } : undefined,
      Modelo: modelo ? { Modelo: modelo.Modelo, Descripcion: modelo.Descripcion } : undefined,
      Ano: record.Ano,
      NumeroMotor: record.NumeroMotor,
      NumeroChasis: record.NumeroChasis,
      Color: record.Color,
      FechaCompra: record.FechaCompra,
      MontoCompra: record.MontoCompra,
      Vendido: record.Vendido,
      FechaVenta: record.FechaVenta ?? null,
      MontoVenta: record.MontoVenta ?? null,
    };
  }
}
