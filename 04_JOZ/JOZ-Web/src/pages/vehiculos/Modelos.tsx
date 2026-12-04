import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import ModeloDeleteDialog from "../../components/vehiculos/modelos/ModeloDeleteDialog";
import ModeloFormDialog from "../../components/vehiculos/modelos/ModeloFormDialog";
import ModelosFilters from "../../components/vehiculos/modelos/ModelosFilters";
import ModelosMessage from "../../components/vehiculos/modelos/ModelosMessage";
import ModelosPageHeader from "../../components/vehiculos/modelos/ModelosPageHeader";
import { useAuthContext } from "../../contexts/AuthContext";
import { useModelosCrud } from "../../hooks/useModelosCrud";
import { includesNormalized } from "../../utils/text";

export default function Modelos() {
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const { modelos, loading, submitting, error, success, formMode, formOpen, selectedModelo, deleteTarget, loadModelos, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } =
    useModelosCrud();

  const [filters, setFilters] = useState<{ Modelo?: string; Descripcion?: string }>({});

  const filteredModelos = useMemo(() => {
    const fModelo = filters.Modelo ?? "";
    const fDescripcion = filters.Descripcion ?? "";

    return modelos.filter((m) => {
      if (fModelo && !includesNormalized(m.Modelo, fModelo)) return false;
      if (fDescripcion && !includesNormalized(m.Descripcion, fDescripcion)) return false;
      return true;
    });
  }, [modelos, filters]);

  const modeloOptions = useMemo(() => Array.from(new Set(modelos.map((m) => m.Modelo).filter(Boolean))), [modelos]);
  const descripcionOptions = useMemo(() => Array.from(new Set(modelos.map((m) => m.Descripcion).filter(Boolean))), [modelos]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <ModelosPageHeader displayName={displayName} />

        <ModelosFilters
          loading={loading}
          submitting={submitting}
          onReload={() => void loadModelos()}
          onCreate={openCreateForm}
          onFilterChange={(f) => setFilters(f)}
          modeloOptions={modeloOptions}
          descripcionOptions={descripcionOptions}
        />

        <ModelosMessage modelos={filteredModelos} totalCount={modelos.length} loading={loading} error={error} success={success} onCloseSuccess={clearSuccess} onEdit={openEditForm} onDelete={openDeleteDialog} />
      </Stack>

      <ModeloFormDialog open={formOpen} mode={formMode} modelo={selectedModelo} loading={submitting} onClose={closeForm} onSubmit={submitForm} />

      <ModeloDeleteDialog open={Boolean(deleteTarget)} modelo={deleteTarget} loading={submitting} onClose={closeDeleteDialog} onConfirm={confirmDelete} />
    </Container>
  );
}

