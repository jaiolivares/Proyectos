export interface MarcaModeloVehiculo {
  Id: number;
  IdMarca: number;
  Marca?: { Marca: string; Descripcion: string };
  IdModelo: number;
  Modelo?: { Modelo: string; Descripcion: string };
}

export interface MarcaModeloVehiculoPayload {
  IdMarca: number;
  IdModelo: number;
}
