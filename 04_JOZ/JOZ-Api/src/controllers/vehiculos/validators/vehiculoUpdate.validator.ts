export function ValidataEstructuraUpdateBody(body: any): { valid: boolean; errors?: string[] } {
  const errors: string[] = [];

  if (!body || typeof body !== "object") {
    return { valid: false, errors: ["Body debe ser un objeto"] };
  }

  if (typeof body.IdMarcaModeloVehiculo !== "number" || Number.isNaN(body.IdMarcaModeloVehiculo)) {
    errors.push("IdMarcaModeloVehiculo debe ser número");
  }

  if (typeof body.Ano !== "number" || !Number.isInteger(body.Ano)) {
    errors.push("Ano debe ser entero");
  }

  if (typeof body.NumeroMotor !== "string" || body.NumeroMotor.trim() === "") {
    errors.push("NumeroMotor es requerido");
  }

  if (typeof body.NumeroChasis !== "string" || body.NumeroChasis.trim() === "") {
    errors.push("NumeroChasis es requerido");
  }

  if (typeof body.Color !== "string" || body.Color.trim() === "") {
    errors.push("Color es requerido");
  }

  if (!body.FechaCompra) {
    errors.push("FechaCompra es requerida");
  } else {
    const fecha = body.FechaCompra instanceof Date ? body.FechaCompra : new Date(body.FechaCompra);
    if (isNaN(fecha.getTime())) {
      errors.push("FechaCompra no es una fecha válida");
    }
  }

  if (typeof body.MontoCompra !== "number" || Number.isNaN(body.MontoCompra)) {
    errors.push("MontoCompra debe ser número");
  }

  if (body.Vendido !== undefined && typeof body.Vendido !== "boolean") {
    errors.push("Vendido debe ser booleano");
  }

  if (body.Vendido === true) {
    if (body.FechaVenta === undefined || body.FechaVenta === null) {
      errors.push("FechaVenta es requerida");
    } else {
      const fechaVenta = body.FechaVenta instanceof Date ? body.FechaVenta : new Date(body.FechaVenta);
      if (isNaN(fechaVenta.getTime())) {
        errors.push("FechaVenta no es una fecha válida");
      } else if (body.FechaCompra && fechaVenta <= new Date(body.FechaCompra)) {
        errors.push("FechaVenta debe ser posterior a FechaCompra");
      }
    }

    if (body.MontoVenta !== undefined && (typeof body.MontoVenta !== "number" || !Number.isFinite(body.MontoVenta) || !Number.isInteger(body.MontoVenta))) {
      errors.push("MontoVenta debe ser número entero");
    } else if (body.MontoVenta === undefined || body.MontoVenta <= 0) {
      errors.push("MontoVenta debe ser mayor a 0");
    }
  }

  return { valid: errors.length === 0, errors: errors.length ? errors : undefined };
}
