export interface Mantencion {
  Id: number;
  IdVehiculo: number;
  Vehiculo?: { Id: number; IdMarcaModeloVehiculo: number; Marca: string; Modelo: string } | null;
  Fecha: string;
  IdTaller: number;
  Taller?: { Id: number; Nombre: string } | null;
  Servicio: string;
  MontoTotal: number;
  Kilometraje?: number | null;
  Boleta?: string | null;
  IdUsuarioCreacion: number;
}

export interface MantencionPayload {
  IdVehiculo: number;
  Fecha: string;
  IdTaller: number;
  Servicio: string;
  MontoTotal: number;
  Kilometraje?: number | null;
  Boleta?: string | null;
  BoletaFiles?: File[];
  BoletasEliminadas?: string[];
  IdUsuario?: number;
}
