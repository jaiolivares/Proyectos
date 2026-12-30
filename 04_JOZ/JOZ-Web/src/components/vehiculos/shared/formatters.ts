export function toDateInputValue(value?: string | Date | null) {
  if (!value) {
    return "";
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

export function formatDateLabel(value?: string | Date | null) {
  if (!value) {
    return "-";
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("es-CL").format(date);
}

export function formatCurrency(value?: number | null) {
  if (value == null) {
    return "-";
  }

  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatSeparadorDeMiles(value?: number | null) {
  if (value == null) {
    return "-";
  }

  return new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 }).format(value);
}

export function formatIntegerInput(value: string | number) {
  const digits = String(value).replace(/\D/g, "");
  return digits ? new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 }).format(Number(digits)) : "";
}

export function parseIntegerInput(value: string) {
  return Number(value.replace(/\D/g, ""));
}
