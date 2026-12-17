import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { Mantencion, MantencionPayload } from "../../models/vehiculos/mantencion";

export interface IMantencionService {
  fetchAll(): Promise<Mantencion[]>;
  create(payload: MantencionPayload): Promise<Mantencion>;
  update(id: number, payload: MantencionPayload): Promise<Mantencion>;
  remove(id: number): Promise<string>;
}

export class MantencionService implements IMantencionService {
  constructor(private readonly httpClient = http) {}

  async fetchAll(): Promise<Mantencion[]> {
    try {
      const response = await this.httpClient.get<ApiResponse<Mantencion[]>>("/mantencion/obtenerTodos");
      return response.data.Dato ?? [];
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return [];
      }

      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible cargar las mantenciones");
    }
  }

  async create(payload: MantencionPayload): Promise<Mantencion> {
    try {
      const response = await this.httpClient.post<ApiResponse<Mantencion>>("/mantencion/crear", payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó la mantención creada");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible crear la mantención");
    }
  }

  async update(id: number, payload: MantencionPayload): Promise<Mantencion> {
    try {
      const response = await this.httpClient.patch<ApiResponse<Mantencion>>(`/mantencion/actualizar/${id}`, payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó la mantención actualizada");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible actualizar la mantención");
    }
  }

  async remove(id: number): Promise<string> {
    try {
      const response = await this.httpClient.delete<ApiResponse<string>>(`/mantencion/eliminar/${id}`);
      return response.data.Mensaje || response.data.Dato || "Mantención eliminada";
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible eliminar la mantención");
    }
  }
}
