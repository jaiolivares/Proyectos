import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { Marca, MarcaPayload } from "../../models/vehiculos/marca";

export interface IMarcaService {
  fetchAll(): Promise<Marca[]>;
  create(payload: MarcaPayload): Promise<Marca>;
  update(id: number, payload: MarcaPayload): Promise<Marca>;
  remove(id: number): Promise<string>;
}

export class MarcaService implements IMarcaService {
  constructor(private readonly httpClient = http) {}

  async fetchAll(): Promise<Marca[]> {
    try {
      const response = await this.httpClient.get<ApiResponse<Marca[]>>("/marca/obtenerTodos");
      return response.data.Dato ?? [];
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return [];
      }

      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible cargar las marcas");
    }
  }

  async create(payload: MarcaPayload): Promise<Marca> {
    try {
      const response = await this.httpClient.post<ApiResponse<Marca>>("/marca/crear", payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó la marca creada");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible crear la marca");
    }
  }

  async update(id: number, payload: MarcaPayload): Promise<Marca> {
    try {
      const response = await this.httpClient.patch<ApiResponse<Marca>>(`/marca/actualizar/${id}`, payload);
      if (!response.data.Dato) {
        throw new Error(response.data.Mensaje || "La API no retornó la marca actualizada");
      }

      return response.data.Dato;
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible actualizar la marca");
    }
  }

  async remove(id: number): Promise<string> {
    try {
      const response = await this.httpClient.delete<ApiResponse<string>>(`/marca/eliminar/${id}`);
      return response.data.Mensaje || response.data.Dato || "Marca eliminada";
    } catch (error: any) {
      throw new Error(error?.response?.data?.Mensaje || error?.message || "No fue posible eliminar la marca");
    }
  }
}
