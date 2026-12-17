import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MantencionDetalles from "../../../src/pages/vehiculos/MantencionDetalles";

const mocks = vi.hoisted(() => ({
  fetchDetalles: vi.fn(),
  createDetalle: vi.fn(),
  fetchMantenciones: vi.fn(),
  constructorArgs: vi.fn(),
}));

vi.mock("../../../src/contexts/AuthContext", () => ({ useAuthContext: () => ({ user: { Id: 1, Nombre: "Usuario" } }) }));
vi.mock("../../../src/services/vehiculos/mantencionDetalle.service", () => ({
  MantencionDetalleService: class {
    constructor(httpClient: unknown, idMantencion?: number) {
      mocks.constructorArgs(httpClient, idMantencion);
    }
    fetchAll = mocks.fetchDetalles;
    create = mocks.createDetalle;
    update = vi.fn();
    remove = vi.fn();
  },
}));
vi.mock("../../../src/services/vehiculos/mantencion.service", () => ({
  MantencionService: class {
    fetchAll = mocks.fetchMantenciones;
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.fetchDetalles.mockResolvedValue([
    { Id: 10, IdMantencion: 1, Producto: "Aceite", DetalleProducto: "Cambio", Monto: 100 },
    { Id: 20, IdMantencion: 2, Producto: "Filtro", DetalleProducto: "Reemplazo", Monto: 200 },
  ]);
  mocks.fetchMantenciones.mockResolvedValue([{ Id: 1, Servicio: "Mantención uno" }, { Id: 2, Servicio: "Mantención dos" }]);
  mocks.createDetalle.mockResolvedValue({ Id: 30, IdMantencion: 1, Producto: "Bujía", DetalleProducto: "Nueva", Monto: 300 });
});

function renderPage(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><MantencionDetalles /></MemoryRouter>);
}

describe("MantencionDetalles", () => {
  it("filtra por mantención y crea un detalle asociado a ella", async () => {
    renderPage("/vehiculos/detalle-mantenciones?mantencionId=1");
    expect(await screen.findByText("Aceite")).toBeInTheDocument();
    expect(mocks.constructorArgs).toHaveBeenLastCalledWith(undefined, 1);
    expect(screen.queryByText("Filtro")).not.toBeInTheDocument();
    expect(screen.getByText("Detalles de la mantención #1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Agregar detalle/i }));
    const mantencion = await screen.findByDisplayValue("Mantención #1 · Mantención uno");
    expect(mantencion).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/^Producto/), { target: { value: "Bujía" } });
    fireEvent.change(screen.getByLabelText(/^Detalle del producto/), { target: { value: "Nueva" } });
    fireEvent.change(screen.getByLabelText(/^Monto/), { target: { value: "300" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear" }));
    await waitFor(() => expect(mocks.createDetalle).toHaveBeenCalledWith({ IdMantencion: 1, Producto: "Bujía", DetalleProducto: "Nueva", Monto: 300 }));
    expect(await screen.findByText("Bujía")).toBeInTheDocument();
  });

  it("conserva el listado general sin filtro y rechaza identificadores inválidos", async () => {
    const { unmount } = renderPage("/vehiculos/detalle-mantenciones");
    expect(await screen.findByText("Aceite")).toBeInTheDocument();
    expect(mocks.constructorArgs).toHaveBeenLastCalledWith(undefined, undefined);
    expect(screen.getByText("Filtro")).toBeInTheDocument();
    unmount();
    renderPage("/vehiculos/detalle-mantenciones?mantencionId=abc");
    expect(screen.getByText("El identificador de mantención no es válido.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Agregar detalle/i })).not.toBeInTheDocument();
  });
});
