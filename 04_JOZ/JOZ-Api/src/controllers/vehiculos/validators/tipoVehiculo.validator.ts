type ValidationResult = { valid: boolean; errors?: string[] };

export function validarTipoVehiculo(body: unknown, actualizar: boolean): ValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, errors: ["Body debe ser un objeto"] };
  }

  const { Tipo, Descripcion } = body as Record<string, unknown>;
  const errors: string[] = [];

  if (actualizar && Tipo === undefined && Descripcion === undefined) {
    return { valid: false, errors: ["No hay campos para actualizar"] };
  }

  if (!actualizar || Tipo !== undefined) {
    if (typeof Tipo !== "string" || Tipo.trim().length === 0 || Tipo.length > 20) {
      errors.push("Tipo debe ser texto no vacío de hasta 20 caracteres");
    }
  }
  if (!actualizar || Descripcion !== undefined) {
    if (typeof Descripcion !== "string" || Descripcion.length > 60) {
      errors.push("Descripcion debe ser texto de hasta 60 caracteres");
    }
  }

  return { valid: errors.length === 0, errors: errors.length ? errors : undefined };
}
