import { VehiculoDto } from "../../../../dtos/vehiculos/vehiculo/vehiculo.dto";
import { VehiculoQueryRepository } from "../../../../repositories/queries/vehiculos/vehiculo/vehiculo.query.repository";
import { MarcaModeloVehiculoQueryService } from "../../../../services/queries/vehiculos/marcaModeloVehiculo/marcaModeloVehiculo.query.service";

export class VehiculoQueryService {
  private vehiculoQueryRepository: VehiculoQueryRepository;
  private marcaModeloVehiculoQueryService: MarcaModeloVehiculoQueryService;

  constructor(vehiculoQueryRepository?: VehiculoQueryRepository) {
    this.vehiculoQueryRepository = vehiculoQueryRepository ?? new VehiculoQueryRepository();
    this.marcaModeloVehiculoQueryService = new MarcaModeloVehiculoQueryService();
  }

  public async obtenerVehiculos(): Promise<VehiculoDto[]> {
    const vehiculos = await this.vehiculoQueryRepository.obtenerVehiculos();
    return await Promise.all(vehiculos.map((v) => this.mapVehiculo(v)));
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

    return {
      Id: record.Id,
      IdMarcaModeloVehiculo: record.IdMarcaModeloVehiculo,
      Marca: marcaModelo?.Marca,
      Modelo: marcaModelo?.Modelo,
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
