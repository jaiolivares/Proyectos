import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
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

const detailMocks = vi.hoisted(() => ({
  fetchDetalles: vi.fn(),
  createDetalle: vi.fn(),
  fetchMantenciones: vi.fn(),
  constructorArgs: vi.fn(),
}));

vi.mock("../../../src/contexts/AuthContext", () => ({ useAuthContext: () => ({ user: { Id: 1, Nombre: "Usuario" } }) }));
vi.mock("../../../src/hooks/useMantencionesCrud", () => ({ useMantencionesCrud: () => crudHookMock }));
vi.mock("../../../src/components/vehiculos/mantenciones/MantencionFormDialog", () => ({ default: () => null }));
vi.mock("../../../src/components/vehiculos/mantenciones/MantencionDeleteDialog", () => ({ default: () => null }));
vi.mock("../../../src/services/vehiculos/mantencionDetalle.service", () => ({
  MantencionDetalleService: class {
    constructor(httpClient: unknown, idMantencion?: number) {
      detailMocks.constructorArgs(httpClient, idMantencion);
    }
    fetchAll = detailMocks.fetchDetalles;
    create = detailMocks.createDetalle;
    update = vi.fn();
    remove = vi.fn();
  },
}));
vi.mock("../../../src/services/vehiculos/mantencion.service", () => ({
  MantencionService: class {
    fetchAll = detailMocks.fetchMantenciones;
  },
}));

function LocationPath() {
  const { pathname, search } = useLocation();
  return <div data-testid="location">{pathname}{search}</div>;
}

describe("Mantenciones", () => {
  it("muestra y ordena las descripciones relacionadas, incluso si faltan relaciones", () => {
    render(<MemoryRouter><Mantenciones /></MemoryRouter>);

    const rows = screen.getAllByRole("row");
    expect(within(rows[1]).getByText("Peugeot 208")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Mecánica Central")).toBeInTheDocument();
    expect(within(rows[3]).getByText("Vehículo sin descripción")).toBeInTheDocument();
    expect(within(rows[3]).getByText("Taller sin descripción")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Vehículo/i }));
    expect(within(screen.getAllByRole("row")[2]).getByText("Peugeot 208")).toBeInTheDocument();
  });

  it("combina filtros normalizados, limpia y permite buscar todos los campos", () => {
    render(<MemoryRouter><Mantenciones /></MemoryRouter>);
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
    expect(within(screen.getByRole("table")).getByText("Toyota Yaris")).toBeInTheDocument();
  }, 20000);

  it("abre los detalles en un modal y crea un detalle para la mantención seleccionada", async () => {
    detailMocks.fetchDetalles.mockResolvedValue([
      { Id: 10, IdMantencion: 1, Producto: "Bujía", DetalleProducto: "Cambio", Monto: 100 },
      { Id: 15, IdMantencion: 1, Producto: "Aceite nuevo", DetalleProducto: "Cambio", Monto: 150 },
      { Id: 20, IdMantencion: 2, Producto: "Filtro", DetalleProducto: "Reemplazo", Monto: 200 },
    ]);
    detailMocks.createDetalle.mockResolvedValue({ Id: 30, IdMantencion: 1, Producto: "Pastilla", DetalleProducto: "Nueva", Monto: 300 });
    render(
      <MemoryRouter initialEntries={["/vehiculos/mantenciones"]}>
        <LocationPath />
        <Mantenciones />
      </MemoryRouter>,
    );

    fireEvent.click(within(screen.getAllByRole("row")[2]).getByRole("button", { name: "Ver detalles" }));
    const dialog = screen.getByRole("dialog", { name: "Detalles de la mantención #1" });
    expect(await within(dialog).findByText("Bujía")).toBeInTheDocument();
    expect(detailMocks.constructorArgs).toHaveBeenLastCalledWith(undefined, 1);
    fireEvent.click(within(dialog).getByRole("button", { name: "Recargar" }));
    await waitFor(() => expect(detailMocks.fetchDetalles).toHaveBeenCalledTimes(2));
    expect(within(dialog).queryByText("Filtro")).not.toBeInTheDocument();
    expect(within(within(dialog).getAllByRole("row")[1]).getByText("Aceite nuevo")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/vehiculos/mantenciones");
    fireEvent.click(within(dialog).getByRole("button", { name: "Agregar detalle" }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    const newRow = within(dialog).getAllByRole("row")[1];
    expect(within(newRow).getByText("Nuevo")).toBeInTheDocument();
    expect(within(newRow).getByRole("button", { name: "Guardar" })).toBeDisabled();
    fireEvent.change(within(newRow).getByLabelText(/^Producto/), { target: { value: "Pastilla" } });
    fireEvent.change(within(newRow).getByLabelText(/^Detalle del producto/), { target: { value: "Nueva" } });
    fireEvent.change(within(newRow).getByLabelText(/^Monto/), { target: { value: "300" } });
    fireEvent.click(within(newRow).getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(detailMocks.createDetalle).toHaveBeenCalledWith({ IdMantencion: 1, Producto: "Pastilla", DetalleProducto: "Nueva", Monto: 300 }));
    expect(await within(dialog).findByText("Pastilla")).toBeInTheDocument();
    expect(within(within(dialog).getAllByRole("row")[1]).getByText("Pastilla")).toBeInTheDocument();
    fireEvent.click(await within(dialog).findByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/vehiculos/mantenciones");
  }, 20000);

  it("mantiene la fila ante errores y permite cancelarla", async () => {
    detailMocks.fetchDetalles.mockResolvedValue([]);
    detailMocks.createDetalle.mockRejectedValueOnce(new Error("No se pudo guardar"));
    render(<MemoryRouter><Mantenciones /></MemoryRouter>);
    fireEvent.click(within(screen.getAllByRole("row")[1]).getByRole("button", { name: "Ver detalles" }));
    const dialog = screen.getByRole("dialog", { name: "Detalles de la mantención #2" });
    const add = await within(dialog).findByRole("button", { name: "Agregar detalle" });
    await waitFor(() => expect(add).toBeEnabled());
    fireEvent.click(add);
    const row = within(dialog).getAllByRole("row")[1];
    fireEvent.change(within(row).getByLabelText(/^Producto/), { target: { value: "Filtro" } });
    fireEvent.change(within(row).getByLabelText(/^Detalle del producto/), { target: { value: "Nuevo" } });
    fireEvent.change(within(row).getByLabelText(/^Monto/), { target: { value: "-1" } });
    expect(within(row).getByRole("button", { name: "Guardar" })).toBeDisabled();
    fireEvent.change(within(row).getByLabelText(/^Monto/), { target: { value: "100" } });
    fireEvent.click(within(row).getByRole("button", { name: "Guardar" }));
    expect(await within(dialog).findByText("No se pudo guardar")).toBeInTheDocument();
    expect(within(row).getByLabelText(/^Producto/)).toHaveValue("Filtro");
    fireEvent.click(within(row).getByRole("button", { name: "Cancelar" }));
    expect(within(dialog).queryByText("Nuevo")).not.toBeInTheDocument();
    expect(within(dialog).getByText(/No hay detalles de mantención/)).toBeInTheDocument();
  }, 20000);
});
