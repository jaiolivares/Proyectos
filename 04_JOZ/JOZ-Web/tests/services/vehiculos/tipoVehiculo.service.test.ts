import http from "../../../src/api/httpClient";
import { TipoVehiculoService } from "../../../src/services/vehiculos/tipoVehiculo.service";

describe("TipoVehiculoService", () => {
  const service = new TipoVehiculoService();
  const payload = { Tipo: "Auto", Descripcion: "" };
  const item = { Id: 1, ...payload };

  afterEach(() => vi.restoreAllMocks());

  it("usa los endpoints y el contrato de la API", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue({ data: { Dato: [item] } });
    const post = vi.spyOn(http, "post").mockResolvedValue({ data: { Dato: item } });
    const patch = vi.spyOn(http, "patch").mockResolvedValue({ data: { Dato: item } });
    const remove = vi.spyOn(http, "delete").mockResolvedValue({ data: { Dato: "OK", Mensaje: "" } });
    await expect(service.fetchAll()).resolves.toEqual([item]);
    await expect(service.create(payload)).resolves.toEqual(item);
    await expect(service.update(1, payload)).resolves.toEqual(item);
    await expect(service.remove(1)).resolves.toBe("OK");
    expect(get).toHaveBeenCalledWith("/tipoVehiculo/obtenerTodos");
    expect(post).toHaveBeenCalledWith("/tipoVehiculo/crear", payload);
    expect(patch).toHaveBeenCalledWith("/tipoVehiculo/actualizar/1", payload);
    expect(remove).toHaveBeenCalledWith("/tipoVehiculo/eliminar/1");
  });

  it("trata 404 de listado como vacío y muestra los demás errores", async () => {
    vi.spyOn(http, "get")
      .mockRejectedValueOnce({ isAxiosError: true, response: { status: 404 } })
      .mockRejectedValueOnce({ isAxiosError: true, response: { status: 500, data: { Mensaje: "Error de API" } } })
      .mockResolvedValueOnce({ data: { Dato: null } });
    await expect(service.fetchAll()).resolves.toEqual([]);
    await expect(service.fetchAll()).rejects.toThrow("Error de API");
    await expect(service.fetchAll()).rejects.toThrow("La API no retornó los tipos de vehículo");
  });
});
