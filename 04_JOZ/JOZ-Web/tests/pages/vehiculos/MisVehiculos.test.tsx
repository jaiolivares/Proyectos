import { fireEvent, render, screen, within } from "@testing-library/react";
import MisVehiculos from "../../../src/pages/vehiculos/MisVehiculos";
import { Vehiculo } from "../../../src/models/vehiculos/vehiculo";

const vehiculos: Vehiculo[] = [
  { Id: 1, IdMarcaModeloVehiculo: 1, Ano: 2020, NumeroMotor: "M1", NumeroChasis: "C1", Color: "Rojo", FechaCompra: "2020-01-02", MontoCompra: 2000, Vendido: false },
  { Id: 2, IdMarcaModeloVehiculo: 2, Ano: 2020, NumeroMotor: "M2", NumeroChasis: "C2", Color: "Azul", FechaCompra: "2020-01-01", MontoCompra: 1000, Vendido: true, FechaVenta: "2021-03-04", MontoVenta: 3000 },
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
    expect(screen.getByText("Motor: M1")).toBeInTheDocument();
    expect(screen.queryByText("Motor: M2")).not.toBeInTheDocument();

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

  it("filtra por fecha y monto de venta, y ordena fechas y montos usando compra", () => {
    crudHookMock.vehiculos = vehiculos;
    render(<MisVehiculos />);

    fireEvent.change(screen.getByLabelText("Fecha venta"), { target: { value: "2021-03-04" } });
    expect(screen.getByText("Motor: M2")).toBeInTheDocument();
    expect(screen.queryByText("Motor: M1")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    fireEvent.change(screen.getByLabelText("Monto venta"), { target: { value: "$3.000" } });
    expect(screen.getByText("Motor: M2")).toBeInTheDocument();
    expect(screen.queryByText("Motor: M1")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    fireEvent.click(screen.getByRole("button", { name: "Fecha compra" }));
    let rows = screen.getAllByRole("row");
    expect(within(rows[1]).getByText("Motor: M2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Monto compra" }));
    rows = screen.getAllByRole("row");
    expect(within(rows[1]).getByText("Motor: M2")).toBeInTheDocument();
  });

  it("muestra motor y chasis juntos y ordena la columna por motor", () => {
    crudHookMock.vehiculos = [
      { ...vehiculos[0], NumeroMotor: "M2", NumeroChasis: "C1" },
      { ...vehiculos[1], NumeroMotor: "M1", NumeroChasis: "C2" },
    ];
    render(<MisVehiculos />);

    expect(screen.getByRole("columnheader", { name: "Identificadores" })).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Chasis" })).not.toBeInTheDocument();
    expect(screen.getByText("Chasis: C1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Identificadores" }));
    const rows = screen.getAllByRole("row");
    expect(within(rows[1]).getByText("Motor: M1")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Chasis: C2")).toBeInTheDocument();
  });

  it("lista las opciones disponibles de fechas y montos de compra y venta", () => {
    crudHookMock.vehiculos = vehiculos;
    render(<MisVehiculos />);

    for (const [label, option] of [
      ["Fecha compra", "01-01-2020"],
      ["Monto compra", "$1.000"],
      ["Fecha venta", "03-03-2021"],
      ["Monto venta", "$3.000"],
    ]) {
      const input = screen.getByRole("combobox", { name: label });
      fireEvent.focus(input);
      fireEvent.keyDown(input, { key: "ArrowDown" });
      expect(screen.getByRole("option", { name: option })).toBeInTheDocument();
      fireEvent.keyDown(input, { key: "Escape" });
    }
  });
});
