import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { MarcaModeloVehiculo, MarcaModeloVehiculoPayload } from "../../models/vehiculos/marcaModeloVehiculo";

export interface IMarcaModeloVehiculoService {
  fetchAll(): Promise<MarcaModeloVehiculo[]>;
  create(payload: MarcaModeloVehiculoPayload): Promise<MarcaModeloVehiculo>;
  update(id: number, payload: MarcaModeloVehiculoPayload): Promise<MarcaModeloVehiculo>;
  remove(id: number): Promise<string>;
}

export class MarcaModeloVehiculoService implements IMarcaModeloVehiculoService {
  constructor(private readonly httpClient = http) {}

  async fetchAll(): Promise<MarcaModeloVehiculo[]> {
    try {
      const response = await this.httpClient.get<ApiResponse<MarcaModeloVehiculo[]>>("/marcaModeloVehiculo/obtenerTodos");
      return response.data.Dato ?? [];
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return [];
      }

      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible cargar las asociaciones");
    }
  }

  async create(payload: MarcaModeloVehiculoPayload): Promise<MarcaModeloVehiculo> {
    try {
      const response = await this.httpClient.post<ApiResponse<MarcaModeloVehiculo>>("/marcaModeloVehiculo/crear", payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó la asociación creada");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible crear la asociación");
    }
  }

  async update(id: number, payload: MarcaModeloVehiculoPayload): Promise<MarcaModeloVehiculo> {
    try {
      const response = await this.httpClient.patch<ApiResponse<MarcaModeloVehiculo>>(`/marcaModeloVehiculo/actualizar/${id}`, payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó la asociación actualizada");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible actualizar la asociación");
    }
  }

  async remove(id: number): Promise<string> {
    try {
      const response = await this.httpClient.delete<ApiResponse<string>>(`/marcaModeloVehiculo/eliminar/${id}`);
      return response.data.Mensaje || response.data.Dato || "Asociación eliminada";
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible eliminar la asociación");
    }
  }
}
