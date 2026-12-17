import { describe, expect, it, jest } from "@jest/globals";
import { MantencionQueryRepository } from "../../src/repositories/queries/vehiculos/mantencion/mantencion.query.repository";
import prisma from "../../src/prisma";

jest.mock("../../src/prisma", () => ({
  __esModule: true,
  default: { mantencion: { findMany: jest.fn(), findFirst: jest.fn() } },
}));

describe("MantencionQueryRepository", () => {
  it("debe exponer métodos básicos", () => {
    const repo = new MantencionQueryRepository();
    expect(typeof repo.obtenerMantencion).toBe("function");
    expect(typeof repo.obtenerMantenciones).toBe("function");
  });

  it("incluye el kilometraje en el listado y el detalle", async () => {
    const record = { Id: 1, IdVehiculo: 2, Fecha: new Date("2026-01-01"), IdTaller: 3, Servicio: "Revisión", MontoTotal: 100, Kilometraje: 45000, Boleta: null, IdUsuarioCreacion: 4 };
    jest.mocked(prisma.mantencion.findMany).mockResolvedValueOnce([record]);
    jest.mocked(prisma.mantencion.findFirst).mockResolvedValueOnce(record);
    const repo = new MantencionQueryRepository();

    expect((await repo.obtenerMantenciones())[0].Kilometraje).toBe(45000);
    expect((await repo.obtenerMantencion(1))?.Kilometraje).toBe(45000);
  });
});
