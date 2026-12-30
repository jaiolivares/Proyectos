import { fireEvent, render, screen, within } from "@testing-library/react";
import VehiculosFilters from "../../../src/components/vehiculos/vehiculos/VehiculosFilters";

describe("VehiculosFilters", () => {
  it("combina los filtros, normaliza los valores y limpia todos los campos", () => {
    const onFilterChange = vi.fn();
    render(<VehiculosFilters loading={false} submitting={false} onReload={vi.fn()} onCreate={vi.fn()} onFilterChange={onFilterChange} />);

    expect(screen.getByRole("button", { name: "Limpiar" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Marca-Modelo"), { target: { value: " Toyota " } });
    fireEvent.change(screen.getByLabelText("Año"), { target: { value: "2020" } });
    fireEvent.change(screen.getByLabelText("Motor"), { target: { value: "M1" } });
    fireEvent.change(screen.getByLabelText("Chasis"), { target: { value: "C1" } });
    fireEvent.change(screen.getByLabelText("Color"), { target: { value: "Rojo" } });
    fireEvent.change(screen.getByLabelText("Fecha compra"), { target: { value: "01-01-2020" } });
    fireEvent.change(screen.getByLabelText("Monto compra"), { target: { value: " 1000 " } });
    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Vendido" }));
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: "Sí" }));
    fireEvent.change(screen.getByLabelText("Fecha venta"), { target: { value: "02-02-2020" } });
    fireEvent.change(screen.getByLabelText("Monto venta"), { target: { value: " 2000 " } });

    expect(onFilterChange).toHaveBeenLastCalledWith({
      MarcaModelo: "Toyota", Ano: "2020", Motor: "M1", Chasis: "C1",
      Color: "Rojo", FechaCompra: "01-01-2020", MontoCompra: "1000", Vendido: "Sí",
      FechaVenta: "02-02-2020", MontoVenta: "2000",
    });

    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(onFilterChange).toHaveBeenLastCalledWith({});
    expect(screen.getByLabelText("Marca-Modelo")).toHaveValue("");
    expect(screen.getByLabelText("Monto compra")).toHaveValue("");
    expect(screen.getByLabelText("Fecha venta")).toHaveValue("");
    expect(screen.getByLabelText("Monto venta")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Limpiar" })).toBeDisabled();
    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Vendido" }));
    expect(within(screen.getByRole("listbox")).getByRole("option", { name: "Todos" })).toHaveAttribute("aria-selected", "true");
  }, 15000);
});
