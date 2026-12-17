import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import { useMantencionDetallesCrud } from "../../../hooks/useMantencionDetallesCrud";
import { Mantencion } from "../../../models/vehiculos/mantencion";
import CrudContent from "../shared/CrudContent";
import DeleteDialog from "../shared/DeleteDialog";
import MantencionDetalleFormDialog from "./MantencionDetalleFormDialog";
import MantencionDetalleTable from "./MantencionDetalleTable";

type Props = {
  mantencion: Mantencion;
  onClose: () => void;
};

export default function MantencionDetallesDialog({ mantencion, onClose }: Props) {
  const { items, loading, submitting, error, success, formMode, formOpen, selectedItem, deleteTarget, loadItems, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } =
    useMantencionDetallesCrud(undefined, mantencion.Id);
  const creating = formOpen && formMode === "create";

  return (
    <>
      <Dialog open onClose={submitting ? undefined : onClose} fullWidth maxWidth="md" aria-labelledby="mantencion-detalles-title">
        <DialogTitle id="mantencion-detalles-title">Detalles de la mantención #{mantencion.Id}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" onClick={() => void loadItems()} disabled={loading || submitting || creating}>Recargar</Button>
              <Button variant="contained" onClick={openCreateForm} disabled={loading || submitting || creating}>Agregar detalle</Button>
            </Stack>
            <CrudContent loading={loading} error={error} success={success} loadingLabel="Cargando detalles de mantención..." onCloseSuccess={clearSuccess}>
              <MantencionDetalleTable items={items.filter((item) => item.IdMantencion === mantencion.Id)} onEdit={openEditForm} onDelete={openDeleteDialog} createRow={creating ? { mantencionId: mantencion.Id, submitting, onSubmit: submitForm, onCancel: closeForm } : undefined} />
            </CrudContent>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={submitting}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <MantencionDetalleFormDialog open={formOpen && formMode === "edit"} mode={formMode} item={selectedItem} mantencionId={mantencion.Id} loading={submitting} submitError={formOpen ? error : null} onClose={closeForm} onSubmit={submitForm} />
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
