import { MantencionDetalleService } from "../../../src/services/vehiculos/mantencionDetalle.service";

describe("MantencionDetalleService", () => {
  it("envía idMantencion cuando corresponde y conserva la consulta general", async () => {
    const httpClient = { get: vi.fn().mockResolvedValue({ data: { Dato: [] } }) };

    await new MantencionDetalleService(httpClient as any, 2).fetchAll();
    expect(httpClient.get).toHaveBeenLastCalledWith("/mantencionDetalle/obtenerTodos", { params: { idMantencion: 2 } });
    await new MantencionDetalleService(httpClient as any).fetchAll();
    expect(httpClient.get).toHaveBeenLastCalledWith("/mantencionDetalle/obtenerTodos");
  });
});
