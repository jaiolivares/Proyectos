export class MarcaModeloVehiculoDto {
  Id: number;
  IdMarca: number;
  Marca?: { Marca: string; Descripcion: string };
  IdModelo: number;
  Modelo?: { Modelo: string; Descripcion: string };

  constructor(Id: number, IdMarca: number, IdModeloVehiculo: number) {
    this.Id = Id;
    this.IdMarca = IdMarca;
    this.IdModelo = IdModeloVehiculo;
  }
}
