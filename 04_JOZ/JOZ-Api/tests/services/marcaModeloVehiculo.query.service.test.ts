import { MarcaModeloVehiculoQueryService } from "../../src/services/queries/vehiculos/marcaModeloVehiculo/marcaModeloVehiculo.query.service";

describe("MarcaModeloVehiculoQueryService", () => {
  const obtenerMarcaModeloVehiculo = jest.fn();
  const obtenerMarcaModeloVehiculos = jest.fn();
  const obtenerMarca = jest.fn();
  const obtenerModelo = jest.fn();

  const buildService = () =>
    new MarcaModeloVehiculoQueryService({
      obtenerMarcaModeloVehiculo,
      obtenerMarcaModeloVehiculos,
    } as any, { obtenerMarca } as any, { obtenerModelo } as any);

  beforeEach(() => {
    obtenerMarcaModeloVehiculo.mockReset();
    obtenerMarcaModeloVehiculos.mockReset();
    obtenerMarca.mockReset();
    obtenerModelo.mockReset();
  });

  it("retorna null cuando la asociación no existe", async () => {
    obtenerMarcaModeloVehiculo.mockResolvedValue(null);

    const result = await buildService().obtenerMarcaModeloVehiculo(99);

    expect(result).toBeNull();
  });

  it("mapea correctamente una asociación", async () => {
    obtenerMarcaModeloVehiculo.mockResolvedValue({ Id: 10, IdMarca: 1, IdModelo: 2 });
    obtenerMarca.mockResolvedValue({ Id: 1, Marca: "Toyota", Descripcion: "Fabricante japonés" });
    obtenerModelo.mockResolvedValue({ Id: 2, Modelo: "Corolla", Descripcion: "Sedán compacto" });

    const result = await buildService().obtenerMarcaModeloVehiculo(10);

    expect(result).toEqual({
      Id: 10,
      IdMarca: 1,
      Marca: { Marca: "Toyota", Descripcion: "Fabricante japonés" },
      IdModelo: 2,
      Modelo: { Modelo: "Corolla", Descripcion: "Sedán compacto" },
    });
  });

  it("mapea una lista de asociaciones", async () => {
    obtenerMarcaModeloVehiculos.mockResolvedValue([{ Id: 10, IdMarca: 1, IdModelo: 2 }]);
    obtenerMarca.mockResolvedValue({ Id: 1, Marca: "Toyota", Descripcion: "Fabricante japonés" });
    obtenerModelo.mockResolvedValue({ Id: 2, Modelo: "Corolla", Descripcion: "Sedán compacto" });

    const result = await buildService().obtenerMarcaModeloVehiculos();

    expect(result).toHaveLength(1);
    expect(obtenerMarca).toHaveBeenCalledWith(1);
    expect(obtenerModelo).toHaveBeenCalledWith(2);
    expect(result[0]).toEqual({
      Id: 10,
      IdMarca: 1,
      Marca: { Marca: "Toyota", Descripcion: "Fabricante japonés" },
      IdModelo: 2,
      Modelo: { Modelo: "Corolla", Descripcion: "Sedán compacto" },
    });
  });
});
