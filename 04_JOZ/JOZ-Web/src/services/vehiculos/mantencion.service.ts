import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { Mantencion, MantencionPayload } from "../../models/vehiculos/mantencion";

function toFormData(payload: MantencionPayload) {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (key === "BoletaFiles" || key === "BoletasEliminadas") {
      return;
    }

    if (value == null) {
      if (key === "Kilometraje") {
        formData.append(key, "");
      }
      return;
    }

    formData.append(key, String(value));
  });

  payload.BoletaFiles?.forEach((file) => formData.append("Boletas", file));
  payload.BoletasEliminadas?.forEach((fileName) => formData.append("BoletasEliminadas", fileName));
  return formData;
}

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

  async fetchBoletaMaxFiles(): Promise<number> {
    const response = await this.httpClient.get<ApiResponse<{ MaxFiles: number }>>("/mantencion/boletas/configuracion");
    if (!response.data.Dato?.MaxFiles) {
      throw new Error(response.data.Mensaje || "La API no informó el límite de archivos");
    }

    return response.data.Dato.MaxFiles;
  }

  async fetchBoleta(id: number, fileName: string): Promise<Blob> {
    const response = await this.httpClient.get<Blob>(`/mantencion/${id}/boletas/${encodeURIComponent(fileName)}`, {
      responseType: "blob",
    });
    return response.data;
  }

  async create(payload: MantencionPayload): Promise<Mantencion> {
    try {
      const response = await this.httpClient.post<ApiResponse<Mantencion>>("/mantencion/crear", toFormData(payload), {
        headers: { "Content-Type": "multipart/form-data" },
      });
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
      const response = await this.httpClient.patch<ApiResponse<Mantencion>>(`/mantencion/actualizar/${id}`, toFormData(payload), {
        headers: { "Content-Type": "multipart/form-data" },
      });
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
