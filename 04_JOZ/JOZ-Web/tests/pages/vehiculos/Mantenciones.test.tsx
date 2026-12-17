import { fireEvent, render, screen, within } from "@testing-library/react";
import Mantenciones from "../../../src/pages/vehiculos/Mantenciones";

const crudHookMock = {
  mantenciones: [
    { Id: 2, IdVehiculo: 20, Vehiculo: { Id: 20, IdMarcaModeloVehiculo: 1, Marca: "Peugeot", Modelo: "208" }, Fecha: "2026-01-15T00:00:00.000Z", IdTaller: 8, Taller: { Id: 8, Nombre: "Mecánica Central" }, Servicio: "Frenos", MontoTotal: 50000, Kilometraje: 45000, Boleta: "B-123", IdUsuarioCreacion: 7 },
    { Id: 1, IdVehiculo: 21, Vehiculo: { Id: 21, IdMarcaModeloVehiculo: 2, Marca: "Toyota", Modelo: "Yaris" }, Fecha: "2026-02-20T00:00:00.000Z", IdTaller: 9, Taller: { Id: 9, Nombre: "Taller Sur" }, Servicio: "Aceite", MontoTotal: 30000, Kilometraje: null, Boleta: null, IdUsuarioCreacion: 4 },
    { Id: 3, IdVehiculo: 22, Fecha: "2026-03-20T00:00:00.000Z", IdTaller: 10, Servicio: "Revisión", MontoTotal: 25000, IdUsuarioCreacion: 4 },
  ],
  loading: false, submitting: false, error: null, success: null, formMode: "create" as const, formOpen: false, selectedMantencion: null, deleteTarget: null,
  loadMantenciones: vi.fn(), openCreateForm: vi.fn(), openEditForm: vi.fn(), closeForm: vi.fn(), openDeleteDialog: vi.fn(), closeDeleteDialog: vi.fn(),
  submitForm: vi.fn(), confirmDelete: vi.fn(), clearSuccess: vi.fn(),
};

vi.mock("../../../src/contexts/AuthContext", () => ({ useAuthContext: () => ({ user: { Id: 1, Nombre: "Usuario" } }) }));
vi.mock("../../../src/hooks/useMantencionesCrud", () => ({ useMantencionesCrud: () => crudHookMock }));
vi.mock("../../../src/components/vehiculos/mantenciones/MantencionFormDialog", () => ({ default: () => null }));
vi.mock("../../../src/components/vehiculos/mantenciones/MantencionDeleteDialog", () => ({ default: () => null }));

describe("Mantenciones", () => {
  it("muestra y ordena las descripciones relacionadas, incluso si faltan relaciones", () => {
    render(<Mantenciones />);

    const rows = screen.getAllByRole("row");
    expect(within(rows[1]).getByText("Peugeot 208")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Mecánica Central")).toBeInTheDocument();
    expect(within(rows[3]).getByText("Vehículo sin descripción")).toBeInTheDocument();
    expect(within(rows[3]).getByText("Taller sin descripción")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Vehículo/i }));
    expect(within(screen.getAllByRole("row")[2]).getByText("Peugeot 208")).toBeInTheDocument();
  });

  it("combina filtros normalizados, limpia y permite buscar todos los campos", () => {
    render(<Mantenciones />);
    const input = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

    input("Vehículo", "peugeot 208");
    input("Taller", "mecanica");
    input("Kilometraje", "45000");
    input("Boleta", "b-123");
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.getByText("Frenos")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(screen.getAllByRole("row")).toHaveLength(4);
    input("ID mantención", "1");
    input("Fecha", "2026-02");
    input("Monto total", "30000");
    input("Id usuario", "4");
    input("Servicio", "aceite");
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.getByText("Toyota Yaris")).toBeInTheDocument();
  }, 20000);
});
