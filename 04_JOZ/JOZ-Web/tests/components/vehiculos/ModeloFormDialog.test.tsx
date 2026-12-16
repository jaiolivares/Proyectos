import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ModeloFormDialog from "../../../src/components/vehiculos/modelos/ModeloFormDialog";

const fetchAll = vi.hoisted(() => vi.fn());

vi.mock("../../../src/services/vehiculos/tipoVehiculo.service", () => ({
  TipoVehiculoService: class {
    fetchAll = fetchAll;
  },
}));

const tipos = [
  { Id: 2, Tipo: "Camión", Descripcion: "Carga" },
  { Id: 1, Tipo: "Automóvil", Descripcion: "Pasajeros" },
];

describe("ModeloFormDialog", () => {
  beforeEach(() => {
    fetchAll.mockReset();
    fetchAll.mockResolvedValue(tipos);
  });

  it("permite seleccionar un tipo y envía su identificador al crear", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ModeloFormDialog open mode="create" onClose={vi.fn()} onSubmit={onSubmit} />);

    const selector = await screen.findByRole("combobox", { name: /Tipo de vehículo/ });
    await waitFor(() => expect(selector).toBeEnabled());
    fireEvent.change(screen.getByRole("textbox", { name: /Modelo/ }), { target: { value: "  Modelo nuevo  " } });
    fireEvent.change(screen.getByRole("textbox", { name: /Descripción/ }), { target: { value: " Descripción " } });
    expect(screen.getByRole("button", { name: "Crear" })).toBeDisabled();
    fireEvent.mouseDown(selector);
    fireEvent.click(await screen.findByRole("option", { name: "Camión" }));
    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({
      IdTipoVehiculo: 2,
      Modelo: "Modelo nuevo",
      Descripcion: "Descripción",
    }));
  });

  it("mantiene el tipo seleccionado al editar", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ModeloFormDialog
        open
        mode="edit"
        modelo={{ Id: 10, IdTipoVehiculo: 1, Modelo: "Modelo", Descripcion: "Descripción" }}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    await waitFor(() => expect(screen.getByRole("combobox", { name: /Tipo de vehículo/ })).toHaveValue("Automóvil"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ IdTipoVehiculo: 1, Modelo: "Modelo", Descripcion: "Descripción" }));
  });

  it("bloquea el guardado si el tipo editado ya no existe", async () => {
    render(
      <ModeloFormDialog
        open
        mode="edit"
        modelo={{ Id: 10, IdTipoVehiculo: 99, Modelo: "Modelo", Descripcion: "Descripción" }}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(await screen.findByText("El tipo de vehículo seleccionado ya no existe en la API")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
  });

  it("muestra errores de carga e impide crear sin tipos disponibles", async () => {
    fetchAll.mockRejectedValue(new Error("Error de conexión"));
    render(<ModeloFormDialog open mode="create" onClose={vi.fn()} onSubmit={vi.fn()} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Error de conexión");
    expect(screen.getByRole("combobox", { name: /Tipo de vehículo/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Crear" })).toBeDisabled();
  });

  it("informa cuando no hay tipos disponibles", async () => {
    fetchAll.mockResolvedValue([]);
    render(<ModeloFormDialog open mode="create" onClose={vi.fn()} onSubmit={vi.fn()} />);

    expect(await screen.findByText("No hay tipos de vehículo disponibles desde la API")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crear" })).toBeDisabled();
  });
});
