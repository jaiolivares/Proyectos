import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import MarcaDeleteDialog from "../../components/vehiculos/marcas/MarcaDeleteDialog";
import MarcaFormDialog from "../../components/vehiculos/marcas/MarcaFormDialog";
import MarcasFilters from "../../components/vehiculos/marcas/MarcasFilters";
import MarcasMessage from "../../components/vehiculos/marcas/MarcasMessage";
import MarcasPageHeader from "../../components/vehiculos/marcas/MarcasPageHeader";
import { useAuthContext } from "../../contexts/AuthContext";
import { useMarcasCrud } from "../../hooks/useMarcasCrud";
import { includesNormalized } from "../../utils/text";

export default function Marcas() {
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const { marcas, loading, submitting, error, success, formMode, formOpen, selectedMarca, deleteTarget, loadMarcas, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } =
    useMarcasCrud();

  const [filters, setFilters] = useState<{ Marca?: string; Descripcion?: string }>({});

  const filteredMarcas = useMemo(() => {
    const fMarca = filters.Marca ?? "";
    const fDescripcion = filters.Descripcion ?? "";

    return marcas.filter((m) => {
      if (fMarca && !includesNormalized(m.Marca, fMarca)) return false;
      if (fDescripcion && !includesNormalized(m.Descripcion, fDescripcion)) return false;
      return true;
    });
  }, [marcas, filters]);

  const marcaOptions = useMemo(() => Array.from(new Set(marcas.map((m) => m.Marca).filter(Boolean))), [marcas]);
  const descripcionOptions = useMemo(() => Array.from(new Set(marcas.map((m) => m.Descripcion).filter(Boolean))), [marcas]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <MarcasPageHeader displayName={displayName} />

        <MarcasFilters
          loading={loading}
          submitting={submitting}
          onReload={() => void loadMarcas()}
          onCreate={openCreateForm}
          onFilterChange={(f) => setFilters(f)}
          marcaOptions={marcaOptions}
          descripcionOptions={descripcionOptions}
        />

        <MarcasMessage marcas={filteredMarcas} totalCount={marcas.length} loading={loading} error={error} success={success} onCloseSuccess={clearSuccess} onEdit={openEditForm} onDelete={openDeleteDialog} />
      </Stack>

      <MarcaFormDialog open={formOpen} mode={formMode} marca={selectedMarca} loading={submitting} onClose={closeForm} onSubmit={submitForm} />

      <MarcaDeleteDialog open={Boolean(deleteTarget)} marca={deleteTarget} loading={submitting} onClose={closeDeleteDialog} onConfirm={confirmDelete} />
    </Container>
  );
}
