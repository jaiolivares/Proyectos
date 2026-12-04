import { Marca, MarcaPayload } from "../../../src/models/vehiculos/marca";
import { MarcaService } from "../../../src/services/vehiculos/marca.service";

describe("MarcaService", () => {
  const payload: MarcaPayload = {
    Marca: "Toyota",
    Descripcion: "Japonesa",
  };

  const marca: Marca = {
    Id: 99,
    ...payload,
  };

  it("fetchAll retorna marcas y tolera respuesta sin Dato", async () => {
    const httpClient = {
      get: vi
        .fn()
        .mockResolvedValueOnce({ data: { Dato: [marca] } })
        .mockResolvedValueOnce({ data: { Dato: null } }),
    };

    const service = new MarcaService(httpClient as any);

    await expect(service.fetchAll()).resolves.toEqual([marca]);
    await expect(service.fetchAll()).resolves.toEqual([]);
    expect(httpClient.get).toHaveBeenCalledWith("/marca/obtenerTodos");
  });

  it("fetchAll retorna lista vacía ante un 404", async () => {
    const httpClient = {
      get: vi.fn().mockRejectedValue({ response: { status: 404, data: {} } }),
    };

    await expect(new MarcaService(httpClient as any).fetchAll()).resolves.toEqual([]);
  });

  it("create retorna la marca creada y propaga mensaje de negocio", async () => {
    const httpClient = {
      post: vi
        .fn()
        .mockResolvedValueOnce({ data: { Dato: marca } })
        .mockResolvedValueOnce({ data: { Dato: null, Mensaje: "Sin marca" } }),
    };

    const service = new MarcaService(httpClient as any);

    await expect(service.create(payload)).resolves.toEqual(marca);
    await expect(service.create(payload)).rejects.toThrow("Sin marca");
    expect(httpClient.post).toHaveBeenCalledWith("/marca/crear", payload);
  });

  it("update retorna la marca actualizada", async () => {
    const httpClient = {
      patch: vi.fn().mockResolvedValue({ data: { Dato: marca } }),
    };

    const service = new MarcaService(httpClient as any);

    await expect(service.update(marca.Id, payload)).resolves.toEqual(marca);
    expect(httpClient.patch).toHaveBeenCalledWith(`/marca/actualizar/${marca.Id}`, payload);
  });

  it("remove retorna el mensaje de eliminación", async () => {
    const httpClient = {
      delete: vi.fn().mockResolvedValue({ data: { Mensaje: "Marca eliminada" } }),
    };

    const service = new MarcaService(httpClient as any);

    await expect(service.remove(marca.Id)).resolves.toBe("Marca eliminada");
    expect(httpClient.delete).toHaveBeenCalledWith(`/marca/eliminar/${marca.Id}`);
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

    await expect(new MarcaService(fetchClient as any).fetchAll()).rejects.toThrow("Error de carga");
    await expect(new MarcaService(removeClient as any).remove(marca.Id)).rejects.toThrow("Error de red");
  });
});
