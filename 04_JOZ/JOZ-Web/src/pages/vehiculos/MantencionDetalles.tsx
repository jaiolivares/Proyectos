import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import MantencionDetalleFormDialog from "../../components/vehiculos/mantencionDetalles/MantencionDetalleFormDialog";
import MantencionDetalleTable from "../../components/vehiculos/mantencionDetalles/MantencionDetalleTable";
import CrudContent from "../../components/vehiculos/shared/CrudContent";
import CrudPageHeader from "../../components/vehiculos/shared/CrudPageHeader";
import CrudPanel from "../../components/vehiculos/shared/CrudPanel";
import DeleteDialog from "../../components/vehiculos/shared/DeleteDialog";
import { ROUTE_PATHS } from "../../config/routes";
import { useAuthContext } from "../../contexts/AuthContext";
import { useMantencionDetallesCrud } from "../../hooks/useMantencionDetallesCrud";

export default function MantencionDetalles() {
  const [searchParams] = useSearchParams();
  const mantencionParam = searchParams.get("mantencionId");
  const parsedMantencionId = mantencionParam && /^[1-9]\d*$/.test(mantencionParam) ? Number(mantencionParam) : null;
  const mantencionId = parsedMantencionId != null && Number.isSafeInteger(parsedMantencionId) ? parsedMantencionId : null;
  const invalidMantencion = mantencionParam != null && mantencionId == null;
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const { items, loading, submitting, error, success, formMode, formOpen, selectedItem, deleteTarget, loadItems, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } =
    useMantencionDetallesCrud(undefined, mantencionId ?? undefined);
  const visibleItems = mantencionId == null ? items : items.filter((item) => item.IdMantencion === mantencionId);
  const editing = formOpen && formMode === "edit" && selectedItem;

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <CrudPageHeader title="Detalle de Mantenciones" description="Administra los ítems de detalle asociados a cada mantención registrada en tu API." displayName={displayName} />
        {mantencionId != null && (
          <>
            <Alert severity="info">Detalles de la mantención #{mantencionId}</Alert>
            <Button component={RouterLink} to={ROUTE_PATHS.vehiculosMantenciones} sx={{ alignSelf: "flex-start" }}>
              Volver a mantenciones
            </Button>
          </>
        )}
        {invalidMantencion && <Alert severity="error">El identificador de mantención no es válido.</Alert>}
        {!invalidMantencion && (
          <>
            <CrudPanel
              title="CRUD de detalles"
              description="Crea, edita, elimina y recarga detalles de mantención desde los endpoints protegidos de JOZ-Api."
              createLabel="Agregar detalle"
              loading={loading}
              submitting={submitting || formOpen}
              onReload={() => void loadItems()}
              onCreate={openCreateForm}
            />
            <CrudContent loading={loading} error={error} success={success} loadingLabel="Cargando detalles de mantención..." onCloseSuccess={clearSuccess}>
              <MantencionDetalleTable
                items={visibleItems}
                onEdit={openEditForm}
                onDelete={openDeleteDialog}
                editRow={editing ? { item: editing, submitting, onSubmit: submitForm, onCancel: closeForm } : undefined}
              />
            </CrudContent>
          </>
        )}
      </Stack>

      <MantencionDetalleFormDialog open={formOpen && formMode === "create"} mode={formMode} item={selectedItem} mantencionId={mantencionId ?? undefined} loading={submitting} onClose={closeForm} onSubmit={submitForm} />

      <DeleteDialog
        open={Boolean(deleteTarget)}
        title="Eliminar detalle"
        item={deleteTarget}
        loading={submitting}
        getDescription={(item) => (item ? `Se eliminará el detalle #${item.Id} de la mantención ${item.IdMantencion}.` : "Selecciona un detalle válido para eliminar.")}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </Container>
  );
}
