export class TipoVehiculoDto {
  Id: number;
  Tipo: string;
  Descripcion: string;

  constructor(Id: number, Tipo: string, Descripcion: string) {
    this.Id = Id;
    this.Tipo = Tipo;
    this.Descripcion = Descripcion;
  }
}
