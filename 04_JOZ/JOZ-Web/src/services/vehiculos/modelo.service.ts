import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { Modelo, ModeloPayload } from "../../models/vehiculos/modelo";

export interface IModeloService {
  fetchAll(): Promise<Modelo[]>;
  create(payload: ModeloPayload): Promise<Modelo>;
  update(id: number, payload: ModeloPayload): Promise<Modelo>;
  remove(id: number): Promise<string>;
}

export class ModeloService implements IModeloService {
  constructor(private readonly httpClient = http) {}

  async fetchAll(): Promise<Modelo[]> {
    try {
      const response = await this.httpClient.get<ApiResponse<Modelo[]>>("/modelo/obtenerTodos");
      return response.data.Dato ?? [];
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return [];
      }

      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible cargar los modelos");
    }
  }

  async create(payload: ModeloPayload): Promise<Modelo> {
    try {
      const response = await this.httpClient.post<ApiResponse<Modelo>>("/modelo/crear", payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó el modelo creado");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible crear el modelo");
    }
  }

  async update(id: number, payload: ModeloPayload): Promise<Modelo> {
    try {
      const response = await this.httpClient.patch<ApiResponse<Modelo>>(`/modelo/actualizar/${id}`, payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó el modelo actualizado");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible actualizar el modelo");
    }
  }

  async remove(id: number): Promise<string> {
    try {
      const response = await this.httpClient.delete<ApiResponse<string>>(`/modelo/eliminar/${id}`);
      return response.data.Mensaje || response.data.Dato || "Modelo eliminado";
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible eliminar el modelo");
    }
  }
}
