import { act, renderHook, waitFor } from "@testing-library/react";
import { useModelosCrud } from "../../src/hooks/useModelosCrud";
import { Modelo, ModeloPayload } from "../../src/models/vehiculos/modelo";
import { IModeloService } from "../../src/services/vehiculos/modelo.service";

describe("useModelosCrud", () => {
  const modelosBase: Modelo[] = [
    { Id: 1, IdTipoVehiculo: 1, Modelo: "Corolla", Descripcion: "Sedán compacto" },
    { Id: 3, IdTipoVehiculo: 2, Modelo: "Ranger", Descripcion: "Pickup mediana" },
    { Id: 2, IdTipoVehiculo: 1, Modelo: "Rio", Descripcion: "Hatchback" },
  ];

  const nuevoPayload: ModeloPayload = {
    IdTipoVehiculo: 1,
    Modelo: "Yaris",
    Descripcion: "Hatchback urbano",
  };

  function createServiceMock(overrides: Partial<IModeloService> = {}): IModeloService {
    return {
      fetchAll: vi.fn().mockResolvedValue(modelosBase),
      create: vi.fn().mockResolvedValue({ Id: 4, ...nuevoPayload }),
      update: vi.fn().mockImplementation(async (id: number, payload: ModeloPayload) => ({ Id: id, ...payload })),
      remove: vi.fn().mockResolvedValue("Modelo eliminado correctamente."),
      ...overrides,
    };
  }

  it("carga modelos ordenados descendentemente al iniciar", async () => {
    const service = createServiceMock();

    const { result } = renderHook(() => useModelosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(service.fetchAll).toHaveBeenCalledTimes(1);
    expect(result.current.modelos.map((item) => item.Id)).toEqual([3, 2, 1]);
    expect(result.current.error).toBeNull();
  });

  it("expone error cuando falla la carga inicial", async () => {
    const service = createServiceMock({
      fetchAll: vi.fn().mockRejectedValue(new Error("Carga fallida")),
    });

    const { result } = renderHook(() => useModelosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe("Carga fallida");
    });

    expect(result.current.modelos).toEqual([]);
  });

  it("crea modelos, cierra el formulario y publica mensaje de éxito", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useModelosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.openCreateForm();
    });

    expect(result.current.formOpen).toBe(true);
    expect(result.current.formMode).toBe("create");

    vi.mocked(service.fetchAll).mockResolvedValueOnce([{ Id: 4, ...nuevoPayload }, ...modelosBase]);

    await act(async () => {
      await result.current.submitForm(nuevoPayload);
    });

    expect(service.create).toHaveBeenCalledWith(nuevoPayload);
    expect(result.current.modelos.map((item) => item.Id)).toEqual([4, 3, 2, 1]);
    expect(result.current.success).toBe("Modelo Yaris creado correctamente.");
    expect(result.current.formOpen).toBe(false);
    expect(result.current.selectedModelo).toBeNull();
  });

  it("actualiza modelos existentes y confirma el mensaje de éxito", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useModelosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const original = modelosBase[0];
    const updatedPayload: ModeloPayload = {
      IdTipoVehiculo: 2,
      Modelo: "Corolla Cross",
      Descripcion: "SUV compacto",
    };

    act(() => {
      result.current.openEditForm(original);
    });

    vi.mocked(service.fetchAll).mockResolvedValueOnce([
      { Id: original.Id, ...updatedPayload },
      ...modelosBase.slice(1),
    ]);

    await act(async () => {
      await result.current.submitForm(updatedPayload);
    });

    expect(service.update).toHaveBeenCalledWith(original.Id, updatedPayload);
    expect(result.current.modelos.find((item) => item.Id === original.Id)).toEqual({
      Id: original.Id,
      ...updatedPayload,
    });
    expect(result.current.success).toBe("Modelo Corolla Cross actualizado correctamente.");
  });

  it("elimina modelos usando el target seleccionado", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useModelosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const target = modelosBase[1];

    act(() => {
      result.current.openDeleteDialog(target);
    });

    expect(result.current.deleteTarget).toEqual(target);

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(service.remove).toHaveBeenCalledWith(target.Id);
    expect(result.current.modelos.some((item) => item.Id === target.Id)).toBe(false);
    expect(result.current.deleteTarget).toBeNull();
    expect(result.current.success).toBe("Modelo eliminado correctamente.");
  });
});
