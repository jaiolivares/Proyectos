import axios from "axios";
import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { TipoVehiculo, TipoVehiculoPayload } from "../../models/vehiculos/tipoVehiculo";

export interface ITipoVehiculoService {
  fetchAll(): Promise<TipoVehiculo[]>;
  create(payload: TipoVehiculoPayload): Promise<TipoVehiculo>;
  update(id: number, payload: TipoVehiculoPayload): Promise<TipoVehiculo>;
  remove(id: number): Promise<string>;
}

function message(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.Mensaje || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export class TipoVehiculoService implements ITipoVehiculoService {
  constructor(private readonly httpClient = http) {}

  async fetchAll(): Promise<TipoVehiculo[]> {
    try {
      const response = await this.httpClient.get<ApiResponse<TipoVehiculo[]>>("/tipoVehiculo/obtenerTodos");
      if (!response.data.Dato) throw new Error(response.data.Mensaje || "La API no retornó los tipos de vehículo");
      return response.data.Dato;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 404) return [];
      throw new Error(message(error, "No fue posible cargar los tipos de vehículo"));
    }
  }

  async create(payload: TipoVehiculoPayload): Promise<TipoVehiculo> {
    try {
      const response = await this.httpClient.post<ApiResponse<TipoVehiculo>>("/tipoVehiculo/crear", payload);
      if (!response.data.Dato) throw new Error(response.data.Mensaje || "La API no retornó el tipo de vehículo creado");
      return response.data.Dato;
    } catch (error: unknown) {
      throw new Error(message(error, "No fue posible crear el tipo de vehículo"));
    }
  }

  async update(id: number, payload: TipoVehiculoPayload): Promise<TipoVehiculo> {
    try {
      const response = await this.httpClient.patch<ApiResponse<TipoVehiculo>>(`/tipoVehiculo/actualizar/${id}`, payload);
      if (!response.data.Dato) throw new Error(response.data.Mensaje || "La API no retornó el tipo de vehículo actualizado");
      return response.data.Dato;
    } catch (error: unknown) {
      throw new Error(message(error, "No fue posible actualizar el tipo de vehículo"));
    }
  }

  async remove(id: number): Promise<string> {
    try {
      const response = await this.httpClient.delete<ApiResponse<string>>(`/tipoVehiculo/eliminar/${id}`);
      const result = response.data.Mensaje || response.data.Dato;
      if (!result) throw new Error("La API no confirmó la eliminación del tipo de vehículo");
      return result;
    } catch (error: unknown) {
      throw new Error(message(error, "No fue posible eliminar el tipo de vehículo"));
    }
  }
}
