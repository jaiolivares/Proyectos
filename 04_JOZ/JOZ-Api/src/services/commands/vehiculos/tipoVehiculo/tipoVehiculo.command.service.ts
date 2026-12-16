import { TipoVehiculoCreateRequestDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculoCreateRequest.dto";
import { TipoVehiculoCreateResponseDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculoCreateResponse.dto";
import { TipoVehiculoUpdateRequestDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculoUpdateRequest.dto";
import { TipoVehiculoUpdateResponseDto } from "../../../../dtos/vehiculos/tipoVehiculo/tipoVehiculoUpdateResponse.dto";
import { TipoVehiculoCommandRepository } from "../../../../repositories/commands/vehiculos/tipoVehiculo/tipoVehiculo.command.repository";
import { TipoVehiculoQueryService } from "../../../queries/vehiculos/tipoVehiculo/tipoVehiculo.query.service";

export class TipoVehiculoCommandService {
  constructor(
    private tipoVehiculoCommandRepository = new TipoVehiculoCommandRepository(),
    private tipoVehiculoQueryService = new TipoVehiculoQueryService(),
  ) {}

  public async crearTipoVehiculo(req: TipoVehiculoCreateRequestDto): Promise<TipoVehiculoCreateResponseDto> {
    return this.tipoVehiculoCommandRepository.crearTipoVehiculo(req);
  }

  public async actualizarTipoVehiculo(id: number, req: TipoVehiculoUpdateRequestDto): Promise<TipoVehiculoUpdateResponseDto | null> {
    if (!(await this.tipoVehiculoQueryService.obtenerTipoVehiculo(id))) return null;
    return this.tipoVehiculoCommandRepository.actualizarTipoVehiculo(id, req);
  }

  public async eliminarTipoVehiculo(id: number): Promise<string | null> {
    if (!(await this.tipoVehiculoQueryService.obtenerTipoVehiculo(id))) return null;
    return this.tipoVehiculoCommandRepository.eliminarTipoVehiculo(id);
  }
}
