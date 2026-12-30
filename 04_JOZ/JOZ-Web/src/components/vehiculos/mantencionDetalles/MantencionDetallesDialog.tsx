import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useMantencionDetallesCrud } from "../../../hooks/useMantencionDetallesCrud";
import { Mantencion } from "../../../models/vehiculos/mantencion";
import CrudContent from "../shared/CrudContent";
import DeleteDialog from "../shared/DeleteDialog";
import { formatCurrency } from "../shared/formatters";
import MantencionDetalleTable from "./MantencionDetalleTable";

type Props = {
  mantencion: Mantencion;
  onClose: () => void;
};

export default function MantencionDetallesDialog({ mantencion, onClose }: Props) {
  const { items, loading, submitting, error, success, formMode, formOpen, selectedItem, deleteTarget, loadItems, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } =
    useMantencionDetallesCrud(undefined, mantencion.Id);
  const creating = formOpen && formMode === "create";
  const editing = formOpen && formMode === "edit" && selectedItem;
  const [draftMonto, setDraftMonto] = useState<number | null>(null);
  const details = items.filter((item) => item.IdMantencion === mantencion.Id);
  const savedTotal = details.reduce((total, item) => total + item.Monto, 0);
  const previewTotal = creating ? savedTotal + (draftMonto ?? 0) : editing ? savedTotal - editing.Monto + (draftMonto ?? editing.Monto) : savedTotal;
  const difference = mantencion.MontoTotal - previewTotal;

  return (
    <>
      <Dialog open onClose={submitting ? undefined : onClose} fullWidth maxWidth="lg" aria-labelledby="mantencion-detalles-title">
        <DialogTitle id="mantencion-detalles-title">
          Detalles de la mantención #{mantencion.Id} - {mantencion.Servicio}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                onClick={() => {
                  setDraftMonto(null);
                  openCreateForm();
                }}
                disabled={loading || submitting || formOpen}
              >
                Agregar detalle
              </Button>
            </Stack>
            {difference !== 0 && (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                <Paper variant="outlined" sx={{ flex: 1, p: 1.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Monto total mantención
                  </Typography>
                  <Typography fontWeight={600}>{formatCurrency(mantencion.MontoTotal)}</Typography>
                </Paper>
                <Paper variant="outlined" sx={{ flex: 1, p: 1.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Suma de detalles
                  </Typography>
                  <Typography fontWeight={600}>{formatCurrency(previewTotal)}</Typography>
                </Paper>
                <Paper variant="outlined" sx={{ flex: 1, p: 1.5, borderColor: "warning.main" }}>
                  <Typography variant="caption" color="text.secondary">
                    Diferencia
                  </Typography>
                  <Typography fontWeight={600} color="warning.main">
                    {formatCurrency(difference)}
                  </Typography>
                </Paper>
              </Stack>
            )}
            <CrudContent loading={loading} error={error} success={success} loadingLabel="Cargando detalles de mantención..." onCloseSuccess={clearSuccess}>
              <MantencionDetalleTable
                items={details}
                onEdit={(item) => {
                  setDraftMonto(item.Monto);
                  openEditForm(item);
                }}
                onDelete={openDeleteDialog}
                createRow={creating ? { mantencionId: mantencion.Id, submitting, onSubmit: submitForm, onCancel: closeForm, onMontoChange: setDraftMonto } : undefined}
                editRow={editing ? { item: editing, submitting, onSubmit: submitForm, onCancel: closeForm, onMontoChange: setDraftMonto } : undefined}
              />
            </CrudContent>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={submitting}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      <DeleteDialog
        open={Boolean(deleteTarget)}
        title="Eliminar detalle"
        item={deleteTarget}
        loading={submitting}
        error={deleteTarget ? error : null}
        getDescription={(item) => (item ? `Se eliminará el detalle #${item.Id} de la mantención ${item.IdMantencion}.` : "Selecciona un detalle válido para eliminar.")}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </>
  );
}
