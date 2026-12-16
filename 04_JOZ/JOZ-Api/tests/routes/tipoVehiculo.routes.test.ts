/// <reference types="jest" />
import jwt from "jsonwebtoken";
import request from "supertest";

jest.mock("../../src/prisma", () => ({
  __esModule: true,
  default: {
    tipoVehiculo: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    modeloVehiculo: { findFirst: jest.fn() },
    errorApi: { create: jest.fn().mockResolvedValue({}) },
  },
}));

import app from "../../src/app";
import config from "../../src/config";
import prisma from "../../src/prisma";
import { ModeloQueryService } from "../../src/services/queries/vehiculos/modelo/modelo.query.service";
import { TipoVehiculoQueryService } from "../../src/services/queries/vehiculos/tipoVehiculo/tipoVehiculo.query.service";

const db = jest.mocked(prisma.tipoVehiculo);
const token = jwt.sign({ Id: 1 }, config.jwt.secret);
const tipo = { Id: 3, Tipo: "Auto", Descripcion: "Automóvil" };

describe("CRUD tipoVehiculo", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("requiere autenticación", async () => {
    const response = await request(app).get("/api/tipoVehiculo/obtenerTodos");
    expect(response.status).toBe(401);
    expect(db.findMany).not.toHaveBeenCalled();
  });

  it("obtiene la lista y un registro, manteniendo la consulta usada por modelos", async () => {
    db.findMany.mockResolvedValue([tipo]);
    db.findFirst.mockResolvedValue(tipo);
    const all = await request(app).get("/api/tipoVehiculo/obtenerTodos").auth(token, { type: "bearer" });
    const one = await request(app).get("/api/tipoVehiculo/obtenerPorId/3").auth(token, { type: "bearer" });
    expect(all.status).toBe(200);
    expect(all.body.Dato).toEqual([tipo]);
    expect(one.status).toBe(200);
    expect(one.body.Dato).toEqual(tipo);
    expect(db.findFirst).toHaveBeenCalledWith({ where: { Id: 3 } });
    await expect(new TipoVehiculoQueryService().obtenerTipoVehiculo(3)).resolves.toEqual(tipo);
  });

  it("retorna 404 para lista vacía o entidad inexistente", async () => {
    db.findMany.mockResolvedValue([]);
    db.findFirst.mockResolvedValue(null);
    expect((await request(app).get("/api/tipoVehiculo/obtenerTodos").auth(token, { type: "bearer" })).status).toBe(404);
    expect((await request(app).get("/api/tipoVehiculo/obtenerPorId/3").auth(token, { type: "bearer" })).status).toBe(404);
    expect((await request(app).patch("/api/tipoVehiculo/actualizar/3").auth(token, { type: "bearer" }).send({ Tipo: "Auto" })).status).toBe(404);
    expect((await request(app).delete("/api/tipoVehiculo/eliminar/3").auth(token, { type: "bearer" })).status).toBe(404);
    expect(db.update).not.toHaveBeenCalled();
    expect(db.delete).not.toHaveBeenCalled();
  });

  it("mantiene la relación TipoVehiculo en las consultas de modelos", async () => {
    jest.mocked(prisma.modeloVehiculo.findFirst).mockResolvedValue({ Id: 2, IdTipoVehiculo: 3, Modelo: "Modelo", Descripcion: "Ejemplo" });
    db.findFirst.mockResolvedValue(tipo);
    await expect(new ModeloQueryService().obtenerModelo(2)).resolves.toEqual({
      Id: 2, IdTipoVehiculo: 3, TipoVehiculo: { Tipo: "Auto", Descripcion: "Automóvil" }, Modelo: "Modelo", Descripcion: "Ejemplo",
    });
  });

  it("crea y normaliza textos sin convertir valores que parecen fechas", async () => {
    const created = { Id: 3, Tipo: "2020-01-01", Descripcion: "Auto" };
    db.create.mockResolvedValue(created);
    const response = await request(app).post("/api/tipoVehiculo/crear").auth(token, { type: "bearer" })
      .send({ Tipo: "  2020-01-01  ", Descripcion: " Auto ", Id: 99 });
    expect(response.status).toBe(201);
    expect(response.body.Dato).toEqual(created);
    expect(db.create).toHaveBeenCalledWith({ data: { Tipo: "2020-01-01", Descripcion: "Auto" } });
  });

  it("actualiza parcialmente y elimina un tipo existente", async () => {
    db.findFirst.mockResolvedValue(tipo);
    db.update.mockResolvedValue({ ...tipo, Descripcion: "Actualizado" });
    db.delete.mockResolvedValue(tipo);
    const updated = await request(app).patch("/api/tipoVehiculo/actualizar/3").auth(token, { type: "bearer" }).send({ Descripcion: " Actualizado " });
    expect(updated.status).toBe(200);
    expect(updated.body.Dato).toEqual({ ...tipo, Descripcion: "Actualizado" });
    expect(db.update).toHaveBeenCalledWith({ where: { Id: 3 }, data: { Descripcion: "Actualizado" } });
    const deleted = await request(app).delete("/api/tipoVehiculo/eliminar/3").auth(token, { type: "bearer" });
    expect(deleted.status).toBe(200);
    expect(deleted.body.Dato).toBe("OK");
    expect(db.delete).toHaveBeenCalledWith({ where: { Id: 3 } });
  });

  it("rechaza IDs y cuerpos inválidos antes de acceder a la base", async () => {
    for (const id of ["abc", "0", "-1", "1.5"]) {
      expect((await request(app).get(`/api/tipoVehiculo/obtenerPorId/${id}`).auth(token, { type: "bearer" })).status).toBe(400);
    }
    for (const body of [{ Tipo: "", Descripcion: "ok" }, { Tipo: "x".repeat(21), Descripcion: "ok" }, { Tipo: "Auto" }, { Tipo: "Auto", Descripcion: "x".repeat(61) }]) {
      expect((await request(app).post("/api/tipoVehiculo/crear").auth(token, { type: "bearer" }).send(body)).status).toBe(400);
    }
    expect((await request(app).patch("/api/tipoVehiculo/actualizar/3").auth(token, { type: "bearer" }).send({})).status).toBe(400);
    expect(db.findFirst).not.toHaveBeenCalled();
    expect(db.create).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });

  it("registra errores inesperados sin exponer detalles al cliente", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      db.findMany.mockRejectedValue(new Error("detalle interno"));
      const response = await request(app).get("/api/tipoVehiculo/obtenerTodos").auth(token, { type: "bearer" });
      expect(response.status).toBe(500);
      expect(response.body.Mensaje).toBe("Error interno");
      expect(log).toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
});
