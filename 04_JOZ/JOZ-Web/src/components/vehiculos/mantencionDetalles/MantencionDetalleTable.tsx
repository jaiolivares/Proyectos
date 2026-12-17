import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import { useState } from "react";
import { MantencionDetalle, MantencionDetallePayload } from "../../../models/vehiculos/mantencionDetalle";
import EntityTable, { EntityTableColumn } from "../shared/EntityTable";
import { formatCurrency } from "../shared/formatters";

type Props = {
  items: MantencionDetalle[];
  onEdit: (item: MantencionDetalle) => void;
  onDelete: (item: MantencionDetalle) => void;
  createRow?: {
    mantencionId: number;
    submitting: boolean;
    onSubmit: (payload: MantencionDetallePayload) => Promise<void>;
    onCancel: () => void;
  };
};

const columns: EntityTableColumn<MantencionDetalle>[] = [
  { key: "id", label: "ID", render: (item) => item.Id },
  { key: "mantencion", label: "Id mantención", render: (item) => item.IdMantencion },
  { key: "producto", label: "Producto", render: (item) => item.Producto },
  { key: "detalle", label: "Detalle", render: (item) => item.DetalleProducto },
  { key: "monto", label: "Monto", render: (item) => formatCurrency(item.Monto) },
];

function CreateRow({ mantencionId, submitting, onSubmit, onCancel }: NonNullable<Props["createRow"]>) {
  const [producto, setProducto] = useState("");
  const [detalle, setDetalle] = useState("");
  const [monto, setMonto] = useState("");
  const montoValue = Number(monto);
  const invalid = !producto.trim() || !detalle.trim() || !monto.trim() || !Number.isFinite(montoValue) || montoValue < 0;

  return (
    <TableRow>
      <TableCell>Nuevo</TableCell>
      <TableCell>{mantencionId}</TableCell>
      <TableCell><TextField label="Producto" size="small" required value={producto} onChange={(event) => setProducto(event.target.value)} disabled={submitting} /></TableCell>
      <TableCell><TextField label="Detalle del producto" size="small" required value={detalle} onChange={(event) => setDetalle(event.target.value)} disabled={submitting} /></TableCell>
      <TableCell><TextField label="Monto" size="small" type="number" required inputProps={{ min: 0 }} value={monto} onChange={(event) => setMonto(event.target.value)} disabled={submitting} /></TableCell>
      <TableCell align="right">
        <Stack direction="row" spacing={1}>
          <Button onClick={() => void onSubmit({ IdMantencion: mantencionId, Producto: producto.trim(), DetalleProducto: detalle.trim(), Monto: montoValue })} disabled={invalid || submitting}>Guardar</Button>
          <Button onClick={onCancel} disabled={submitting}>Cancelar</Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
}

export default function MantencionDetalleTable({ items, onEdit, onDelete, createRow }: Props) {
  return (
    <EntityTable items={[...items].sort((left, right) => right.Id - left.Id)} columns={columns} emptyText="No hay detalles de mantención cargados. Usa el botón Agregar detalle para crear el primero." editLabel="Editar detalle" deleteLabel="Eliminar detalle" onEdit={onEdit} onDelete={onDelete} firstRow={createRow && <CreateRow {...createRow} />} actionsDisabled={Boolean(createRow)} />
  );
}
