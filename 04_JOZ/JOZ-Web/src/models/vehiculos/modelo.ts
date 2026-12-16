export interface Modelo {
  Id: number;
  IdTipoVehiculo: number;
  TipoVehiculo?: { Tipo: string; Descripcion: string };
  Modelo: string;
  Descripcion: string;
}

export interface ModeloPayload {
  IdTipoVehiculo: number;
  Modelo: string;
  Descripcion: string;
}
