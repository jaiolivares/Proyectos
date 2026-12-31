import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import { useState } from "react";
import { MantencionDetalle, MantencionDetallePayload } from "../../../models/vehiculos/mantencionDetalle";
import EntityTable, { EntityTableColumn } from "../shared/EntityTable";
import { formatCurrency, formatIntegerInput, parseIntegerInput } from "../shared/formatters";

type Props = {
  items: MantencionDetalle[];
  onEdit: (item: MantencionDetalle) => void;
  onDelete: (item: MantencionDetalle) => void;
  createRow?: {
    mantencionId: number;
    submitting: boolean;
    onSubmit: (payload: MantencionDetallePayload) => Promise<void>;
    onCancel: () => void;
    onMontoChange?: (monto: number | null) => void;
  };
  editRow?: {
    item: MantencionDetalle;
    submitting: boolean;
    onSubmit: (payload: MantencionDetallePayload) => Promise<void>;
    onCancel: () => void;
    onMontoChange?: (monto: number | null) => void;
  };
};

const columns: EntityTableColumn<MantencionDetalle>[] = [
  { key: "id", label: "ID", render: (item) => item.Id },
  { key: "producto", label: "Producto", render: (item) => item.Producto },
  { key: "detalle", label: "Detalle", render: (item) => item.DetalleProducto },
  { key: "monto", label: "Monto", align: "right", render: (item) => formatCurrency(item.Monto) },
];

function FormRow({
  item,
  mantencionId,
  submitting,
  onSubmit,
  onCancel,
  onMontoChange,
}: {
  item?: MantencionDetalle;
  mantencionId: number;
  submitting: boolean;
  onSubmit: (payload: MantencionDetallePayload) => Promise<void>;
  onCancel: () => void;
  onMontoChange?: (monto: number | null) => void;
}) {
  const [producto, setProducto] = useState(item?.Producto ?? "");
  const [detalle, setDetalle] = useState(item?.DetalleProducto ?? "");
  const [monto, setMonto] = useState(item ? formatIntegerInput(item.Monto) : "");
  const montoValue = parseIntegerInput(monto);
  const invalid = !producto.trim() || !detalle.trim() || !monto.trim() || monto.startsWith("-") || !Number.isFinite(montoValue) || montoValue < 0;

  return (
    <TableRow>
      <TableCell>{item?.Id ?? "#"}</TableCell>
      <TableCell>
        <TextField size="small" required value={producto} onChange={(event) => setProducto(event.target.value)} disabled={submitting} />
      </TableCell>
      <TableCell>
        <TextField size="small" required fullWidth sx={{ minWidth: 320 }} value={detalle} onChange={(event) => setDetalle(event.target.value)} disabled={submitting} />
      </TableCell>
      <TableCell align="right">
        <TextField
          size="small"
          required
          slotProps={{ htmlInput: { inputMode: "numeric", style: { textAlign: "right" } } }}
          value={monto}
          onChange={(event) => {
            const rawValue = event.target.value;
            const value = rawValue.startsWith("-") ? rawValue : formatIntegerInput(rawValue);
            setMonto(value);
            onMontoChange?.(value && !value.startsWith("-") ? parseIntegerInput(value) : null);
          }}
          disabled={submitting}
        />
      </TableCell>
      <TableCell align="right">
        <Stack direction="row" spacing={1}>
          <Button onClick={() => void onSubmit({ IdMantencion: mantencionId, Producto: producto.trim(), DetalleProducto: detalle.trim(), Monto: montoValue })} disabled={invalid || submitting}>
            Guardar
          </Button>
          <Button onClick={onCancel} disabled={submitting}>
            Cancelar
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
}

export default function MantencionDetalleTable({ items, onEdit, onDelete, createRow, editRow }: Props) {
  return (
    <EntityTable
      items={[...items].sort((left, right) => right.Id - left.Id)}
      columns={columns}
      emptyText="No hay detalles de mantención cargados. Usa el botón Agregar detalle para crear el primero."
      editLabel="Editar detalle"
      deleteLabel="Eliminar detalle"
      onEdit={onEdit}
      onDelete={onDelete}
      firstRow={createRow && <FormRow {...createRow} />}
      actionsDisabled={Boolean(createRow || editRow)}
      renderItemRow={(item) =>
        editRow?.item.Id === item.Id ? <FormRow item={editRow.item} mantencionId={editRow.item.IdMantencion} submitting={editRow.submitting} onSubmit={editRow.onSubmit} onCancel={editRow.onCancel} onMontoChange={editRow.onMontoChange} /> : null
      }
    />
  );
}
