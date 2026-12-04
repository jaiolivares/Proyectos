import { act, renderHook, waitFor } from "@testing-library/react";
import { useMarcasCrud } from "../../src/hooks/useMarcasCrud";
import { Marca, MarcaPayload } from "../../src/models/vehiculos/marca";
import { IMarcaService } from "../../src/services/vehiculos/marca.service";

describe("useMarcasCrud", () => {
  const marcasBase: Marca[] = [
    { Id: 1, Marca: "Toyota", Descripcion: "Japonesa" },
    { Id: 3, Marca: "Ford", Descripcion: "Estadounidense" },
    { Id: 2, Marca: "Kia", Descripcion: "Coreana" },
  ];

  const nuevoPayload: MarcaPayload = {
    Marca: "Nissan",
    Descripcion: "Japonesa",
  };

  function createServiceMock(overrides: Partial<IMarcaService> = {}): IMarcaService {
    return {
      fetchAll: vi.fn().mockResolvedValue(marcasBase),
      create: vi.fn().mockResolvedValue({ Id: 4, ...nuevoPayload }),
      update: vi.fn().mockImplementation(async (id: number, payload: MarcaPayload) => ({ Id: id, ...payload })),
      remove: vi.fn().mockResolvedValue("Marca eliminada correctamente."),
      ...overrides,
    };
  }

  it("carga marcas ordenadas descendentemente al iniciar", async () => {
    const service = createServiceMock();

    const { result } = renderHook(() => useMarcasCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(service.fetchAll).toHaveBeenCalledTimes(1);
    expect(result.current.marcas.map((item) => item.Id)).toEqual([3, 2, 1]);
    expect(result.current.error).toBeNull();
  });

  it("expone error cuando falla la carga inicial", async () => {
    const service = createServiceMock({
      fetchAll: vi.fn().mockRejectedValue(new Error("Carga fallida")),
    });

    const { result } = renderHook(() => useMarcasCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe("Carga fallida");
    });

    expect(result.current.marcas).toEqual([]);
  });

  it("crea marcas, cierra el formulario y publica mensaje de éxito", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useMarcasCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.openCreateForm();
    });

    expect(result.current.formOpen).toBe(true);
    expect(result.current.formMode).toBe("create");

    vi.mocked(service.fetchAll).mockResolvedValueOnce([{ Id: 4, ...nuevoPayload }, ...marcasBase]);

    await act(async () => {
      await result.current.submitForm(nuevoPayload);
    });

    expect(service.create).toHaveBeenCalledWith(nuevoPayload);
    expect(result.current.marcas.map((item) => item.Id)).toEqual([4, 3, 2, 1]);
    expect(result.current.success).toBe("Marca Nissan creada correctamente.");
    expect(result.current.formOpen).toBe(false);
    expect(result.current.selectedMarca).toBeNull();
  });

  it("actualiza marcas existentes y confirma el mensaje de éxito", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useMarcasCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const original = marcasBase[0];
    const updatedPayload: MarcaPayload = {
      Marca: "Toyota Editada",
      Descripcion: "Japonesa editada",
    };

    act(() => {
      result.current.openEditForm(original);
    });

    vi.mocked(service.fetchAll).mockResolvedValueOnce([
      { Id: original.Id, ...updatedPayload },
      ...marcasBase.slice(1),
    ]);

    await act(async () => {
      await result.current.submitForm(updatedPayload);
    });

    expect(service.update).toHaveBeenCalledWith(original.Id, updatedPayload);
    expect(result.current.marcas.find((item) => item.Id === original.Id)).toEqual({
      Id: original.Id,
      ...updatedPayload,
    });
    expect(result.current.success).toBe("Marca Toyota Editada actualizada correctamente.");
  });

  it("elimina marcas usando el target seleccionado", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useMarcasCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const target = marcasBase[1];

    act(() => {
      result.current.openDeleteDialog(target);
    });

    expect(result.current.deleteTarget).toEqual(target);

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(service.remove).toHaveBeenCalledWith(target.Id);
    expect(result.current.marcas.some((item) => item.Id === target.Id)).toBe(false);
    expect(result.current.deleteTarget).toBeNull();
    expect(result.current.success).toBe("Marca eliminada correctamente.");
  });
});
