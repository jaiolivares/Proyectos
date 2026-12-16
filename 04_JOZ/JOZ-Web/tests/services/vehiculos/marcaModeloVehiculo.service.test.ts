import { MarcaModeloVehiculo, MarcaModeloVehiculoPayload } from "../../../src/models/vehiculos/marcaModeloVehiculo";
import { MarcaModeloVehiculoService } from "../../../src/services/vehiculos/marcaModeloVehiculo.service";

describe("MarcaModeloVehiculoService", () => {
  const payload: MarcaModeloVehiculoPayload = { IdMarca: 2, IdModelo: 5 };
  const asociacion: MarcaModeloVehiculo = { Id: 10, ...payload };

  it("fetchAll devuelve las asociaciones y considera vacío el 404", async () => {
    const httpClient = {
      get: vi.fn().mockResolvedValueOnce({ data: { Dato: [asociacion] } }).mockRejectedValueOnce({ response: { status: 404 } }),
    };
    const service = new MarcaModeloVehiculoService(httpClient as any);

    await expect(service.fetchAll()).resolves.toEqual([asociacion]);
    await expect(service.fetchAll()).resolves.toEqual([]);
    expect(httpClient.get).toHaveBeenCalledWith("/marcaModeloVehiculo/obtenerTodos");
  });

  it("crea, actualiza y elimina con los endpoints del recurso", async () => {
    const httpClient = {
      post: vi.fn().mockResolvedValue({ data: { Dato: asociacion } }),
      patch: vi.fn().mockResolvedValue({ data: { Dato: asociacion } }),
      delete: vi.fn().mockResolvedValue({ data: { Mensaje: "Asociación eliminada" } }),
    };
    const service = new MarcaModeloVehiculoService(httpClient as any);

    await expect(service.create(payload)).resolves.toEqual(asociacion);
    await expect(service.update(10, payload)).resolves.toEqual(asociacion);
    await expect(service.remove(10)).resolves.toBe("Asociación eliminada");
    expect(httpClient.post).toHaveBeenCalledWith("/marcaModeloVehiculo/crear", payload);
    expect(httpClient.patch).toHaveBeenCalledWith("/marcaModeloVehiculo/actualizar/10", payload);
    expect(httpClient.delete).toHaveBeenCalledWith("/marcaModeloVehiculo/eliminar/10");
  });

  it("normaliza los errores de la API", async () => {
    const httpClient = {
      get: vi.fn().mockRejectedValue({ response: { data: { Mensaje: "Error de carga" } } }),
    };
    const service = new MarcaModeloVehiculoService(httpClient as any);

    await expect(service.fetchAll()).rejects.toThrow("Error de carga");
  });
});
