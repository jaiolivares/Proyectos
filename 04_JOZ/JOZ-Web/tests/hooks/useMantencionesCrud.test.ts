import { act, renderHook, waitFor } from "@testing-library/react";
import { useMantencionesCrud } from "../../src/hooks/useMantencionesCrud";
import { Mantencion, MantencionPayload } from "../../src/models/vehiculos/mantencion";
import { IMantencionService } from "../../src/services/vehiculos/mantencion.service";

describe("useMantencionesCrud", () => {
  const mantencionesBase: Mantencion[] = [
    { Id: 1, IdVehiculo: 10, Fecha: "2026-01-10", IdTaller: 2, Servicio: "Cambio de aceite", MontoTotal: 50000, IdUsuarioCreacion: 7 },
    { Id: 3, IdVehiculo: 12, Fecha: "2026-03-10", IdTaller: 4, Servicio: "Frenos", MontoTotal: 80000, IdUsuarioCreacion: 7 },
    { Id: 2, IdVehiculo: 11, Fecha: "2026-02-10", IdTaller: 3, Servicio: "Neumáticos", MontoTotal: 120000, IdUsuarioCreacion: 7 },
  ];

  const nuevoPayload: MantencionPayload = {
    IdVehiculo: 15,
    Fecha: "2026-04-10",
    IdTaller: 5,
    Servicio: "Revisión general",
    MontoTotal: 60000,
    Kilometraje: 45000,
    IdUsuario: 7,
  };

  function createServiceMock(overrides: Partial<IMantencionService> = {}): IMantencionService {
    return {
      fetchAll: vi.fn().mockResolvedValue(mantencionesBase),
      create: vi.fn().mockResolvedValue({ Id: 4, ...nuevoPayload, IdUsuarioCreacion: 7 }),
      update: vi.fn().mockImplementation(async (id: number, payload: MantencionPayload) => ({ Id: id, ...payload, IdUsuarioCreacion: 7 })),
      remove: vi.fn().mockResolvedValue("Mantención eliminada correctamente."),
      ...overrides,
    };
  }

  it("carga mantenciones ordenadas descendentemente al iniciar", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useMantencionesCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(service.fetchAll).toHaveBeenCalledTimes(1);
    expect(result.current.mantenciones.map((item) => item.Id)).toEqual([3, 2, 1]);
    expect(result.current.error).toBeNull();
  });

  it("crea una mantención y recarga la lista", async () => {
    const created = { Id: 4, ...nuevoPayload, IdUsuarioCreacion: 7 };
    const service = createServiceMock({
      fetchAll: vi.fn().mockResolvedValueOnce(mantencionesBase).mockResolvedValueOnce([created, ...mantencionesBase]),
    });
    const { result } = renderHook(() => useMantencionesCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    act(() => result.current.openCreateForm());

    await act(async () => {
      await result.current.submitForm(nuevoPayload);
    });

    expect(service.create).toHaveBeenCalledWith(nuevoPayload);
    expect(service.fetchAll).toHaveBeenCalledTimes(2);
    expect(result.current.mantenciones.map((item) => item.Id)).toEqual([4, 3, 2, 1]);
    expect(result.current.success).toBe("Mantención #4 creada correctamente.");
    expect(result.current.formOpen).toBe(false);
  });

  it("conserva la mantención creada y muestra error si falla la recarga", async () => {
    const service = createServiceMock({
      fetchAll: vi.fn().mockResolvedValueOnce(mantencionesBase).mockRejectedValueOnce(new Error("Recarga fallida")),
    });
    const { result } = renderHook(() => useMantencionesCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    act(() => result.current.openCreateForm());

    await act(async () => {
      await result.current.submitForm(nuevoPayload);
    });

    expect(result.current.mantenciones.map((item) => item.Id)).toEqual([4, 3, 2, 1]);
    expect(result.current.error).toBe("Recarga fallida");
    expect(result.current.success).toBe("Mantención #4 creada correctamente.");
  });

  it("elimina usando la mantención seleccionada como destino", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useMantencionesCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    const target = mantencionesBase[1];
    act(() => result.current.openDeleteDialog(target));

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(service.remove).toHaveBeenCalledWith(target.Id);
    expect(result.current.mantenciones.some((item) => item.Id === target.Id)).toBe(false);
    expect(result.current.deleteTarget).toBeNull();
    expect(result.current.success).toBe("Mantención eliminada correctamente.");
  });
});
