import { fireEvent, render, screen } from "@testing-library/react";
import VehiculoDeleteDialog from "../../../src/components/vehiculos/vehiculos/VehiculoDeleteDialog";
import { Vehiculo } from "../../../src/models/vehiculos/vehiculo";

describe("VehiculoDeleteDialog", () => {
  it("permite confirmar el vehículo seleccionado y bloquea la acción sin vehículo o mientras se elimina", () => {
    const vehiculo: Vehiculo = {
      Id: 42, IdMarcaModeloVehiculo: 1, Ano: 2020, NumeroMotor: "M1", NumeroChasis: "C1",
      Color: "Rojo", FechaCompra: "2020-01-01", MontoCompra: 1000, Vendido: false,
    };
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    const { rerender } = render(<VehiculoDeleteDialog open vehiculo={null} onClose={onClose} onConfirm={onConfirm} />);

    expect(screen.getByText("Selecciona un vehículo válido para eliminar.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminar" })).toBeDisabled();

    rerender(<VehiculoDeleteDialog open vehiculo={vehiculo} loading onClose={onClose} onConfirm={onConfirm} />);
    expect(screen.getByText("Se eliminará el vehículo #42. Esta acción no se puede deshacer.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminando..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();

    rerender(<VehiculoDeleteDialog open vehiculo={vehiculo} onClose={onClose} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
