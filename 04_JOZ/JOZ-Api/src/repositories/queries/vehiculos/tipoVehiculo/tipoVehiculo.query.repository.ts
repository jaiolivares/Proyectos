import { TipoVehiculoModel } from "../../../../models/vehiculos/tipoVehiculo.model";
import prisma from "../../../../prisma";

export class TipoVehiculoQueryRepository {
  public async obtenerTipoVehiculo(id: number): Promise<TipoVehiculoModel | null> {
    const found = await prisma.tipoVehiculo.findFirst({ where: { Id: Number(id) } });
    return found ? this.mapPrismaTipoVehiculo(found) : null;
  }

  private mapPrismaTipoVehiculo(record: any): TipoVehiculoModel {
    return {
      Id: record.Id,
      Tipo: record.Tipo,
      Descripcion: record.Descripcion,
    };
  }
}
