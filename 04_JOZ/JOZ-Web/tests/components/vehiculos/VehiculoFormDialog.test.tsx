import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import VehiculoFormDialog from "../../../src/components/vehiculos/vehiculos/VehiculoFormDialog";

const fetchAll = vi.hoisted(() => vi.fn());

vi.mock("../../../src/services/vehiculos/marcaModeloVehiculo.service", () => ({
  MarcaModeloVehiculoService: class {
    fetchAll = fetchAll;
  },
}));

describe("VehiculoFormDialog", () => {
  beforeEach(() => {
    fetchAll.mockReset();
    fetchAll.mockResolvedValue([
      {
        Id: 1,
        IdMarca: 1,
        IdModelo: 1,
        Marca: { Marca: "Toyota", Descripcion: "" },
        Modelo: { Modelo: "Corolla", Descripcion: "" },
      },
    ]);
  });

  it("muestra y aplica las validaciones de venta antes de enviar", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <VehiculoFormDialog
        open
        mode="edit"
        vehiculo={{
          Id: 9,
          IdMarcaModeloVehiculo: 1,
          Ano: 2024,
          NumeroMotor: "ABC123",
          NumeroChasis: "XYZ987",
          Color: "Negro",
          FechaCompra: "2026-02-03",
          MontoCompra: 15000000,
          Vendido: false,
          FechaVenta: null,
          MontoVenta: null,
        }}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    const vendido = screen.getByRole("checkbox", { name: "Vehículo vendido" });
    const guardar = screen.getByRole("button", { name: "Guardar cambios" });

    fireEvent.click(vendido);

    expect(screen.getByText("La fecha de venta debe ser posterior a la fecha de compra")).toBeInTheDocument();
    expect(screen.getByText("El monto de venta debe ser un número entero mayor a 0")).toBeInTheDocument();
    expect(guardar).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/Fecha venta/), { target: { value: "2026-02-03" } });
    fireEvent.change(screen.getByLabelText(/Monto venta/), { target: { value: "1000" } });
    expect(screen.getByText("La fecha de venta debe ser posterior a la fecha de compra")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Fecha venta/), { target: { value: "2026-02-04" } });
    fireEvent.change(screen.getByLabelText(/Monto venta/), { target: { value: "0" } });
    expect(screen.getByText("El monto de venta debe ser un número entero mayor a 0")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Monto venta/), { target: { value: "1000" } });
    expect(screen.getByLabelText(/Monto venta/)).toHaveValue("1.000");
    await waitFor(() => expect(guardar).toBeEnabled());
    fireEvent.click(guardar);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      Vendido: true,
      FechaVenta: "2026-02-04",
      MontoVenta: 1000,
    })));
  });

  it("formatea el monto de compra al editar y envía su valor numérico", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <VehiculoFormDialog
        open
        mode="edit"
        vehiculo={{
          Id: 9,
          IdMarcaModeloVehiculo: 1,
          Ano: 2024,
          NumeroMotor: "ABC123",
          NumeroChasis: "XYZ987",
          Color: "Negro",
          FechaCompra: "2026-02-03",
          MontoCompra: 15000000,
          Vendido: false,
          FechaVenta: null,
          MontoVenta: null,
        }}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    const montoCompra = screen.getByLabelText(/Monto compra/);
    expect(montoCompra).toHaveValue("15.000.000");

    fireEvent.change(montoCompra, { target: { value: "16500000" } });
    expect(montoCompra).toHaveValue("16.500.000");

    const guardar = screen.getByRole("button", { name: "Guardar cambios" });
    await waitFor(() => expect(guardar).toBeEnabled());
    fireEvent.click(guardar);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      MontoCompra: 16500000,
    })));
  });
});
