import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import http from "../../../src/api/httpClient";
import TiposVehiculo from "../../../src/pages/vehiculos/TiposVehiculo";

vi.mock("../../../src/contexts/AuthContext", () => ({
  useAuthContext: () => ({ user: { Nombre: "Usuario" } }),
}));

describe("TiposVehiculo", () => {
  afterEach(() => vi.restoreAllMocks());

  it("filtra sin distinguir tildes y permite limpiar el filtro", async () => {
    vi.spyOn(http, "get").mockResolvedValue({ data: { Dato: [
      { Id: 1, Tipo: "Camión", Descripcion: "Carga" },
      { Id: 2, Tipo: "Auto", Descripcion: "Particular" },
    ] } });
    render(<TiposVehiculo />);
    expect(await screen.findByText("Camión")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Tipo" }), { target: { value: "camion" } });
    expect(screen.getByText("Camión", { selector: "td" })).toBeInTheDocument();
    expect(screen.queryByText("Auto", { selector: "td" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(screen.getByText("Auto", { selector: "td" })).toBeInTheDocument();
  });

  it("crea, edita y elimina mediante los diálogos", async () => {
    const auto = { Id: 1, Tipo: "Auto", Descripcion: "" };
    const editado = { ...auto, Tipo: "Camioneta" };
    vi.spyOn(http, "get")
      .mockResolvedValueOnce({ data: { Dato: [] } })
      .mockResolvedValueOnce({ data: { Dato: [auto] } })
      .mockResolvedValueOnce({ data: { Dato: [editado] } });
    const post = vi.spyOn(http, "post").mockResolvedValue({ data: { Dato: auto } });
    const patch = vi.spyOn(http, "patch").mockResolvedValue({ data: { Dato: editado } });
    const remove = vi.spyOn(http, "delete").mockResolvedValue({ data: { Dato: "OK", Mensaje: "" } });
    render(<TiposVehiculo />);
    await screen.findByText(/No hay tipos de vehículo cargados/);
    fireEvent.click(screen.getByRole("button", { name: "Agregar tipo de vehículo" }));
    let dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/^Tipo/), { target: { value: " Auto " } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Crear" }));
    expect(await screen.findByText("Auto", { selector: "td" })).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/tipoVehiculo/crear", { Tipo: "Auto", Descripcion: "" });

    fireEvent.click(await screen.findByRole("button", { name: "Editar Auto" }));
    dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/^Tipo/), { target: { value: "Camioneta" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText("Camioneta", { selector: "td" })).toBeInTheDocument();
    expect(patch).toHaveBeenCalledWith("/tipoVehiculo/actualizar/1", { Tipo: "Camioneta", Descripcion: "" });

    fireEvent.click(await screen.findByRole("button", { name: "Eliminar Camioneta" }));
    dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Eliminar" }));
    await waitFor(() => expect(screen.queryByText("Camioneta", { selector: "td" })).not.toBeInTheDocument());
    expect(remove).toHaveBeenCalledWith("/tipoVehiculo/eliminar/1");
    expect(screen.getByText("Tipo de vehículo Camioneta eliminado correctamente.")).toBeInTheDocument();
  });
});
