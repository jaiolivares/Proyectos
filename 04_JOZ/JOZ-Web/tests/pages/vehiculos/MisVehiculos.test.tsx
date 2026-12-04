import { fireEvent, render, screen } from "@testing-library/react";
import MisVehiculos from "../../../src/pages/vehiculos/MisVehiculos";
import { Vehiculo } from "../../../src/models/vehiculos/vehiculo";

const vehiculos: Vehiculo[] = [
  { Id: 1, IdMarcaModeloVehiculo: 1, Ano: 2020, NumeroMotor: "M1", NumeroChasis: "C1", Color: "Rojo", FechaCompra: "2020-01-01", MontoCompra: 1000, Vendido: false },
  { Id: 2, IdMarcaModeloVehiculo: 2, Ano: 2020, NumeroMotor: "M2", NumeroChasis: "C2", Color: "Azul", FechaCompra: "2020-01-02", MontoCompra: 2000, Vendido: true },
];

const crudHookMock = {
  vehiculos,
  loading: false,
  submitting: false,
  error: null,
  success: null,
  formMode: "create" as const,
  formOpen: false,
  selectedVehiculo: null,
  deleteTarget: null,
  loadVehiculos: vi.fn(),
  openCreateForm: vi.fn(),
  openEditForm: vi.fn(),
  closeForm: vi.fn(),
  openDeleteDialog: vi.fn(),
  closeDeleteDialog: vi.fn(),
  submitForm: vi.fn(),
  confirmDelete: vi.fn(),
  clearSuccess: vi.fn(),
};

vi.mock("../../../src/contexts/AuthContext", () => ({ useAuthContext: () => ({ user: null }) }));
vi.mock("../../../src/hooks/useVehiculosCrud", () => ({ useVehiculosCrud: () => crudHookMock }));
vi.mock("../../../src/components/vehiculos/vehiculos/VehiculoFormDialog", () => ({ default: () => null }));

describe("MisVehiculos", () => {
  it("filtra vehículos manteniendo opciones únicas de la lista completa y las actualiza al cambiar los datos", () => {
    crudHookMock.vehiculos = vehiculos;
    const { rerender } = render(<MisVehiculos />);

    const ano = screen.getByRole("combobox", { name: "Año" });
    fireEvent.focus(ano);
    fireEvent.keyDown(ano, { key: "ArrowDown" });
    expect(screen.getAllByRole("option", { name: "2020" })).toHaveLength(1);
    fireEvent.keyDown(ano, { key: "Escape" });

    fireEvent.change(screen.getByRole("combobox", { name: "Color" }), { target: { value: "rojo" } });
    expect(screen.getByRole("cell", { name: "M1" })).toBeInTheDocument();
    expect(screen.queryByRole("cell", { name: "M2" })).not.toBeInTheDocument();

    const motor = screen.getByRole("combobox", { name: "Motor" });
    fireEvent.focus(motor);
    fireEvent.keyDown(motor, { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: "M1" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "M2" })).toBeInTheDocument();
    fireEvent.keyDown(motor, { key: "Escape" });

    crudHookMock.vehiculos = [...vehiculos, { ...vehiculos[0], Id: 3, NumeroMotor: "M3" }];
    rerender(<MisVehiculos />);
    fireEvent.focus(motor);
    fireEvent.keyDown(motor, { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: "M3" })).toBeInTheDocument();
  }, 15000);
});
