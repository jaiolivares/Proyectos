import { fireEvent, render, screen, within } from "@testing-library/react";
import AsociarMarcaModelo from "../../../src/pages/vehiculos/AsociarMarcaModelo";

const associations = [
  {
    Id: 1,
    IdMarca: 1,
    Marca: { Marca: "Honda", Descripcion: "Honda" },
    IdModelo: 1,
    Modelo: { Modelo: "CB300R", Descripcion: "CB300R" },
  },
  {
    Id: 2,
    IdMarca: 2,
    Marca: { Marca: "Suzuki", Descripcion: "Suzuki" },
    IdModelo: 2,
    Modelo: { Modelo: "Maruti", Descripcion: "Maruti" },
  },
];

const crudHookMock = {
  asociaciones: associations,
  loading: false,
  submitting: false,
  error: null,
  success: null,
  formMode: "create" as const,
  formOpen: false,
  selectedAsociacion: null,
  deleteTarget: null,
  loadAsociaciones: vi.fn(),
  openCreateForm: vi.fn(),
  openEditForm: vi.fn(),
  closeForm: vi.fn(),
  openDeleteDialog: vi.fn(),
  closeDeleteDialog: vi.fn(),
  submitForm: vi.fn(),
  confirmDelete: vi.fn(),
  clearSuccess: vi.fn(),
};

vi.mock("../../../src/contexts/AuthContext", () => ({
  useAuthContext: () => ({ user: { Nombre: "Javier" } }),
}));

vi.mock("../../../src/hooks/useMarcaModeloVehiculoCrud", () => ({
  useMarcaModeloVehiculoCrud: () => crudHookMock,
}));

describe("AsociarMarcaModelo page filters", () => {
  it("filtra la grilla por marca y modelo según los valores enviados por los filtros", () => {
    render(<AsociarMarcaModelo />);
    const table = screen.getByRole("table");

    expect(within(table).getAllByRole("row")).toHaveLength(3);

    fireEvent.change(screen.getByRole("combobox", { name: "Marca" }), { target: { value: "Suzuki" } });
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    expect(within(table).getByText("Suzuki · #2")).toBeInTheDocument();
    expect(within(table).queryByText("Honda · #1")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Modelo" }), { target: { value: "Maruti" } });
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    expect(within(table).getByText("Maruti · #2")).toBeInTheDocument();
    expect(within(table).queryByText("CB300R · #1")).not.toBeInTheDocument();
  });
});
