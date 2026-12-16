import { act, renderHook, waitFor } from "@testing-library/react";
import { useMarcaModeloVehiculoCrud } from "../../src/hooks/useMarcaModeloVehiculoCrud";
import { MarcaModeloVehiculo, MarcaModeloVehiculoPayload } from "../../src/models/vehiculos/marcaModeloVehiculo";
import { IMarcaModeloVehiculoService } from "../../src/services/vehiculos/marcaModeloVehiculo.service";

describe("useMarcaModeloVehiculoCrud", () => {
  const asociacionesBase: MarcaModeloVehiculo[] = [
    { Id: 1, IdMarca: 2, IdModelo: 3 },
    { Id: 3, IdMarca: 1, IdModelo: 4 },
    { Id: 2, IdMarca: 2, IdModelo: 5 },
  ];
  const payload: MarcaModeloVehiculoPayload = { IdMarca: 4, IdModelo: 8 };

  function createServiceMock(overrides: Partial<IMarcaModeloVehiculoService> = {}): IMarcaModeloVehiculoService {
    return {
      fetchAll: vi.fn().mockResolvedValue(asociacionesBase),
      create: vi.fn().mockResolvedValue({ Id: 4, ...payload }),
      update: vi.fn().mockImplementation(async (id: number, updatedPayload: MarcaModeloVehiculoPayload) => ({ Id: id, ...updatedPayload })),
      remove: vi.fn().mockResolvedValue("Asociación eliminada correctamente."),
      ...overrides,
    };
  }

  it("carga asociaciones ordenadas descendentemente al iniciar", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useMarcaModeloVehiculoCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(service.fetchAll).toHaveBeenCalledTimes(1);
    expect(result.current.asociaciones.map((item) => item.Id)).toEqual([3, 2, 1]);
  });

  it("crea una asociación y recarga la lista desde el servidor", async () => {
    const created = { Id: 4, ...payload };
    const service = createServiceMock({
      fetchAll: vi.fn().mockResolvedValueOnce(asociacionesBase).mockResolvedValueOnce([created, ...asociacionesBase]),
    });
    const { result } = renderHook(() => useMarcaModeloVehiculoCrud(service));

    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.openCreateForm());

    await act(async () => {
      await result.current.submitForm(payload);
    });

    expect(service.create).toHaveBeenCalledWith(payload);
    expect(service.fetchAll).toHaveBeenCalledTimes(2);
    expect(result.current.asociaciones.map((item) => item.Id)).toEqual([4, 3, 2, 1]);
    expect(result.current.success).toBe("Asociación #4 creada correctamente.");
    expect(result.current.formOpen).toBe(false);
  });

  it("mantiene la asociación guardada y muestra el error si falla la recarga", async () => {
    const created = { Id: 4, ...payload };
    const service = createServiceMock({
      fetchAll: vi.fn().mockResolvedValueOnce(asociacionesBase).mockRejectedValueOnce(new Error("Error de recarga")),
    });
    const { result } = renderHook(() => useMarcaModeloVehiculoCrud(service));

    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.openCreateForm());

    await act(async () => {
      await result.current.submitForm(payload);
    });

    expect(result.current.asociaciones.map((item) => item.Id)).toEqual([4, 3, 2, 1]);
    expect(result.current.error).toBe("Error de recarga");
    expect(result.current.success).toBe("Asociación #4 creada correctamente.");
    expect(result.current.formOpen).toBe(false);
  });

  it("actualiza recargando los datos y elimina el target seleccionado", async () => {
    const updated = { Id: 3, IdMarca: 6, IdModelo: 7 };
    const service = createServiceMock({
      fetchAll: vi.fn().mockResolvedValueOnce(asociacionesBase).mockResolvedValueOnce([updated, asociacionesBase[0], asociacionesBase[2]]),
    });
    const { result } = renderHook(() => useMarcaModeloVehiculoCrud(service));

    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.openEditForm(asociacionesBase[1]));
    await act(async () => {
      await result.current.submitForm({ IdMarca: 6, IdModelo: 7 });
    });

    expect(service.update).toHaveBeenCalledWith(3, { IdMarca: 6, IdModelo: 7 });
    expect(result.current.asociaciones[0]).toEqual(updated);

    act(() => result.current.openDeleteDialog(asociacionesBase[0]));
    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(service.remove).toHaveBeenCalledWith(1);
    expect(result.current.asociaciones.some((item) => item.Id === 1)).toBe(false);
    expect(result.current.deleteTarget).toBeNull();
    expect(result.current.success).toBe("Asociación eliminada correctamente.");
  });
});
