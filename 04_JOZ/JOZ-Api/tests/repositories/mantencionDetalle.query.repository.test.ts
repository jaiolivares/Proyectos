import { describe, expect, it, jest } from "@jest/globals";
import prisma from "../../src/prisma";
import { MantencionDetalleQueryRepository } from "../../src/repositories/queries/vehiculos/mantencionDetalle/mantencionDetalle.query.repository";

jest.mock("../../src/prisma", () => ({
  __esModule: true,
  default: { mantenciondetalle: { findMany: jest.fn() } },
}));

describe("MantencionDetalleQueryRepository", () => {
  it("filtra en la consulta solo cuando se proporciona idMantencion", async () => {
    jest.mocked(prisma.mantenciondetalle.findMany).mockResolvedValue([]);
    const repo = new MantencionDetalleQueryRepository();

    await repo.obtenerMantencionDetalles(2);
    expect(prisma.mantenciondetalle.findMany).toHaveBeenLastCalledWith({ where: { IdMantencion: 2 } });
    await repo.obtenerMantencionDetalles();
    expect(prisma.mantenciondetalle.findMany).toHaveBeenLastCalledWith(undefined);
  });
});
