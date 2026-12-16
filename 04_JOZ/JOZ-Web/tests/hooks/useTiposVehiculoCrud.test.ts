import { act, renderHook, waitFor } from "@testing-library/react";
import { useTiposVehiculoCrud } from "../../src/hooks/useTiposVehiculoCrud";
import { TipoVehiculo, TipoVehiculoPayload } from "../../src/models/vehiculos/tipoVehiculo";
import { ITipoVehiculoService } from "../../src/services/vehiculos/tipoVehiculo.service";

const base: TipoVehiculo[] = [
  { Id: 1, Tipo: "Auto", Descripcion: "Particular" },
  { Id: 3, Tipo: "Camión", Descripcion: "Carga" },
];
const payload: TipoVehiculoPayload = { Tipo: "Moto", Descripcion: "" };

function createServiceMock(): ITipoVehiculoService {
  return {
    fetchAll: vi.fn().mockResolvedValue(base),
    create: vi.fn().mockResolvedValue({ Id: 4, ...payload }),
    update: vi.fn().mockImplementation(async (id: number, values: TipoVehiculoPayload) => ({ Id: id, ...values })),
    remove: vi.fn().mockResolvedValue("Eliminado"),
  };
}

describe("useTiposVehiculoCrud", () => {
  it("carga ordenada y crea recargando desde el servidor", async () => {
    const service = createServiceMock();
    vi.mocked(service.fetchAll).mockResolvedValueOnce(base).mockResolvedValueOnce([...base, { Id: 4, ...payload }]);
    const { result } = renderHook(() => useTiposVehiculoCrud(service));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.tipos.map((item) => item.Id)).toEqual([3, 1]);
    act(() => result.current.openCreateForm());
    await act(async () => result.current.submitForm(payload));
    expect(service.create).toHaveBeenCalledWith(payload);
    expect(service.fetchAll).toHaveBeenCalledTimes(2);
    expect(result.current.tipos.map((item) => item.Id)).toEqual([4, 3, 1]);
    expect(result.current.formOpen).toBe(false);
    expect(result.current.success).toBe("Tipo de vehículo Moto creado correctamente.");
  });

  it("actualiza el seleccionado y notifica si falla la recarga", async () => {
    const service = createServiceMock();
    vi.mocked(service.fetchAll).mockResolvedValueOnce(base).mockRejectedValueOnce(new Error("Recarga fallida"));
    const { result } = renderHook(() => useTiposVehiculoCrud(service));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.openEditForm(base[0]));
    await act(async () => result.current.submitForm(payload));
    expect(service.update).toHaveBeenCalledWith(1, payload);
    expect(result.current.tipos.find((item) => item.Id === 1)).toEqual({ Id: 1, ...payload });
    expect(result.current.error).toBe("Recarga fallida");
    expect(result.current.success).toContain("actualizado correctamente");
    expect(result.current.formOpen).toBe(false);
  });

  it("elimina únicamente el destino y conserva el diálogo si falla", async () => {
    const service = createServiceMock();
    vi.mocked(service.remove).mockRejectedValueOnce(new Error("Tipo en uso")).mockResolvedValueOnce("Eliminado");
    const { result } = renderHook(() => useTiposVehiculoCrud(service));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.openDeleteDialog(base[0]));
    await act(async () => result.current.confirmDelete());
    expect(result.current.error).toBe("Tipo en uso");
    expect(result.current.deleteTarget).toEqual(base[0]);
    await act(async () => result.current.confirmDelete());
    expect(service.remove).toHaveBeenCalledWith(1);
    expect(result.current.tipos).toEqual([base[1]]);
    expect(result.current.deleteTarget).toBeNull();
    expect(result.current.success).toBe("Eliminado");
  });
});
