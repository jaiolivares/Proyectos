import http from "../../api/httpClient";
import { CrudService } from "../../models/vehiculos/crud";
import { MantencionDetalle, MantencionDetallePayload } from "../../models/vehiculos/mantencionDetalle";
import { ApiCrudService } from "./apiCrud.service";

export interface IMantencionDetalleService extends CrudService<MantencionDetalle, MantencionDetallePayload> {}

export class MantencionDetalleService extends ApiCrudService<MantencionDetalle, MantencionDetallePayload> implements IMantencionDetalleService {
  constructor(httpClient = http, private readonly idMantencion?: number) {
    super("/mantencionDetalle", { singular: "el detalle", plural: "los detalles" }, httpClient);
  }

  async fetchAll(): Promise<MantencionDetalle[]> {
    return super.fetchAll(this.idMantencion === undefined ? undefined : { idMantencion: this.idMantencion });
  }
}
