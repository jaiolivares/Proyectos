import { act, renderHook, waitFor } from "@testing-library/react";
import { useVehiculosCrud } from "../../src/hooks/useVehiculosCrud";
import { Vehiculo, VehiculoPayload } from "../../src/models/vehiculos/vehiculo";
import { IVehiculoService } from "../../src/services/vehiculos/vehiculo.service";

describe("useVehiculosCrud", () => {
  const vehiculosBase: Vehiculo[] = [
    { Id: 1, IdMarcaModeloVehiculo: 10, Ano: 2020, NumeroMotor: "M1", NumeroChasis: "C1", Color: "Rojo", FechaCompra: "2020-01-01", MontoCompra: 1000, Vendido: false },
    { Id: 3, IdMarcaModeloVehiculo: 10, Ano: 2021, NumeroMotor: "M3", NumeroChasis: "C3", Color: "Azul", FechaCompra: "2021-01-01", MontoCompra: 2000, Vendido: false },
    { Id: 2, IdMarcaModeloVehiculo: 11, Ano: 2022, NumeroMotor: "M2", NumeroChasis: "C2", Color: "Negro", FechaCompra: "2022-01-01", MontoCompra: 3000, Vendido: true },
  ];

  const nuevoPayload: VehiculoPayload = {
    IdMarcaModeloVehiculo: 10,
    Ano: 2024,
    NumeroMotor: "M4",
    NumeroChasis: "C4",
    Color: "Verde",
    FechaCompra: "2024-01-01",
    MontoCompra: 4000,
  };

  function createServiceMock(overrides: Partial<IVehiculoService> = {}): IVehiculoService {
    return {
      fetchAll: vi.fn().mockResolvedValue(vehiculosBase),
      create: vi.fn().mockResolvedValue({ Id: 4, ...nuevoPayload, Vendido: false }),
      update: vi.fn(),
      remove: vi.fn().mockResolvedValue("Vehículo eliminado correctamente."),
      ...overrides,
    };
  }

  it("carga vehículos ordenados descendentemente al iniciar", async () => {
    const service = createServiceMock();

    const { result } = renderHook(() => useVehiculosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.vehiculos.map((item) => item.Id)).toEqual([3, 2, 1]);
    expect(result.current.error).toBeNull();
  });

  it("crea un vehículo, cierra el formulario y publica mensaje de éxito", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useVehiculosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.openCreateForm();
    });

    await act(async () => {
      await result.current.submitForm(nuevoPayload);
    });

    expect(service.create).toHaveBeenCalledWith(nuevoPayload);
    expect(result.current.success).toBe("Vehículo #4 creado correctamente.");
    expect(result.current.formOpen).toBe(false);
    expect(result.current.selectedVehiculo).toBeNull();
  });

  it("elimina el vehículo seleccionado como target", async () => {
    const service = createServiceMock();
    const { result } = renderHook(() => useVehiculosCrud(service));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const target = vehiculosBase[1];

    act(() => {
      result.current.openDeleteDialog(target);
    });

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(service.remove).toHaveBeenCalledWith(target.Id);
    expect(result.current.vehiculos.some((item) => item.Id === target.Id)).toBe(false);
    expect(result.current.deleteTarget).toBeNull();
    expect(result.current.success).toBe("Vehículo eliminado correctamente.");
  });
});
