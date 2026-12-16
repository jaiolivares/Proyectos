import { render, screen } from "@testing-library/react";
import MarcaModeloVehiculoTable from "../../../src/components/vehiculos/marcaModeloVehiculo/MarcaModeloVehiculoTable";

describe("MarcaModeloVehiculoTable", () => {
  it("muestra la descripción y el nombre asociado a la marca y al modelo", () => {
    render(
      <MarcaModeloVehiculoTable
        asociaciones={[
          {
            Id: 10,
            IdMarca: 2,
            Marca: { Marca: "Toyota", Descripcion: "Fabricante japonés" },
            IdModelo: 5,
            Modelo: { Modelo: "Corolla", Descripcion: "Sedán compacto" },
          },
        ]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("Fabricante japonés")).toBeInTheDocument();
    expect(screen.getByText("Toyota · #2")).toBeInTheDocument();
    expect(screen.getByText("Sedán compacto")).toBeInTheDocument();
    expect(screen.getByText("Corolla · #5")).toBeInTheDocument();
  });
});
