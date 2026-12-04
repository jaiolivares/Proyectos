import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { Vehiculo, VehiculoPayload } from "../../models/vehiculos/vehiculo";

export interface IVehiculoService {
  fetchAll(): Promise<Vehiculo[]>;
  create(payload: VehiculoPayload): Promise<Vehiculo>;
  update(id: number, payload: VehiculoPayload): Promise<Vehiculo>;
  remove(id: number): Promise<string>;
}

export class VehiculoService implements IVehiculoService {
  constructor(private readonly httpClient = http) {}

  async fetchAll(): Promise<Vehiculo[]> {
    try {
      const response = await this.httpClient.get<ApiResponse<Vehiculo[]>>("/vehiculo/obtenerTodos");
      return response.data.Dato ?? [];
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return [];
      }

      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible cargar los vehículos");
    }
  }

  async create(payload: VehiculoPayload): Promise<Vehiculo> {
    try {
      const response = await this.httpClient.post<ApiResponse<Vehiculo>>("/vehiculo/crear", payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó el vehículo creado");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible crear el vehículo");
    }
  }

  async update(id: number, payload: VehiculoPayload): Promise<Vehiculo> {
    try {
      const response = await this.httpClient.patch<ApiResponse<Vehiculo>>(`/vehiculo/actualizar/${id}`, payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó el vehículo actualizado");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible actualizar el vehículo");
    }
  }

  async remove(id: number): Promise<string> {
    try {
      const response = await this.httpClient.delete<ApiResponse<string>>(`/vehiculo/eliminar/${id}`);
      return response.data.Mensaje || response.data.Dato || "Vehículo eliminado";
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible eliminar el vehículo");
    }
  }
}
