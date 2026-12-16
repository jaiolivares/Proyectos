import { TipoVehiculoCreateRequestDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculoCreateRequest.dto";
import { TipoVehiculoUpdateRequestDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculoUpdateRequest.dto";
import { TipoVehiculoModel } from "../../../../models/vehiculos/tipoVehiculo.model";
import prisma from "../../../../prisma";

export class TipoVehiculoCommandRepository {
  public async crearTipoVehiculo(req: TipoVehiculoCreateRequestDto): Promise<TipoVehiculoModel> {
    return prisma.tipoVehiculo.create({ data: { Tipo: req.Tipo, Descripcion: req.Descripcion } });
  }

  public async actualizarTipoVehiculo(id: number, req: TipoVehiculoUpdateRequestDto): Promise<TipoVehiculoModel> {
    const data: TipoVehiculoUpdateRequestDto = {};
    if (req.Tipo !== undefined) data.Tipo = req.Tipo;
    if (req.Descripcion !== undefined) data.Descripcion = req.Descripcion;
    return prisma.tipoVehiculo.update({
      where: { Id: id },
      data,
    });
  }

  public async eliminarTipoVehiculo(id: number): Promise<string> {
    await prisma.tipoVehiculo.delete({ where: { Id: id } });
    return "OK";
  }
}
