import { Modelo, ModeloPayload } from "../../../src/models/vehiculos/modelo";
import { ModeloService } from "../../../src/services/vehiculos/modelo.service";

describe("ModeloService", () => {
  const payload: ModeloPayload = {
    IdTipoVehiculo: 1,
    Modelo: "Corolla",
    Descripcion: "Sedán compacto",
  };

  const modelo: Modelo = {
    Id: 99,
    ...payload,
  };

  it("fetchAll retorna modelos y tolera respuesta sin Dato", async () => {
    const httpClient = {
      get: vi
        .fn()
        .mockResolvedValueOnce({ data: { Dato: [modelo] } })
        .mockResolvedValueOnce({ data: { Dato: null } }),
    };

    const service = new ModeloService(httpClient as any);

    await expect(service.fetchAll()).resolves.toEqual([modelo]);
    await expect(service.fetchAll()).resolves.toEqual([]);
    expect(httpClient.get).toHaveBeenCalledWith("/modelo/obtenerTodos");
  });

  it("fetchAll retorna lista vacía ante un 404", async () => {
    const httpClient = {
      get: vi.fn().mockRejectedValue({ response: { status: 404, data: {} } }),
    };

    await expect(new ModeloService(httpClient as any).fetchAll()).resolves.toEqual([]);
  });

  it("create retorna el modelo creado y propaga mensaje de negocio", async () => {
    const httpClient = {
      post: vi
        .fn()
        .mockResolvedValueOnce({ data: { Dato: modelo } })
        .mockResolvedValueOnce({ data: { Dato: null, Mensaje: "Sin modelo" } }),
    };

    const service = new ModeloService(httpClient as any);

    await expect(service.create(payload)).resolves.toEqual(modelo);
    await expect(service.create(payload)).rejects.toThrow("Sin modelo");
    expect(httpClient.post).toHaveBeenCalledWith("/modelo/crear", payload);
  });

  it("update retorna el modelo actualizado", async () => {
    const httpClient = {
      patch: vi.fn().mockResolvedValue({ data: { Dato: modelo } }),
    };

    const service = new ModeloService(httpClient as any);

    await expect(service.update(modelo.Id, payload)).resolves.toEqual(modelo);
    expect(httpClient.patch).toHaveBeenCalledWith(`/modelo/actualizar/${modelo.Id}`, payload);
  });

  it("remove retorna el mensaje de eliminación", async () => {
    const httpClient = {
      delete: vi.fn().mockResolvedValue({ data: { Mensaje: "Modelo eliminado" } }),
    };

    const service = new ModeloService(httpClient as any);

    await expect(service.remove(modelo.Id)).resolves.toBe("Modelo eliminado");
    expect(httpClient.delete).toHaveBeenCalledWith(`/modelo/eliminar/${modelo.Id}`);
  });

  it("normaliza los errores de fetch y remove", async () => {
    const fetchClient = {
      get: vi.fn().mockRejectedValue({
        response: {
          data: {
            Mensaje: "Error de carga",
          },
        },
      }),
    };
    const removeClient = {
      delete: vi.fn().mockRejectedValue(new Error("Error de red")),
    };

    await expect(new ModeloService(fetchClient as any).fetchAll()).rejects.toThrow("Error de carga");
    await expect(new ModeloService(removeClient as any).remove(modelo.Id)).rejects.toThrow("Error de red");
  });
});
