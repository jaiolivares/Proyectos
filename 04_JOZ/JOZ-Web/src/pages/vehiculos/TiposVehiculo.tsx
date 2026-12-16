import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import TipoVehiculoDeleteDialog from "../../components/vehiculos/tiposVehiculo/TipoVehiculoDeleteDialog";
import TipoVehiculoFormDialog from "../../components/vehiculos/tiposVehiculo/TipoVehiculoFormDialog";
import TiposVehiculoFilters from "../../components/vehiculos/tiposVehiculo/TiposVehiculoFilters";
import TiposVehiculoMessage from "../../components/vehiculos/tiposVehiculo/TiposVehiculoMessage";
import TiposVehiculoPageHeader from "../../components/vehiculos/tiposVehiculo/TiposVehiculoPageHeader";
import { useAuthContext } from "../../contexts/AuthContext";
import { useTiposVehiculoCrud } from "../../hooks/useTiposVehiculoCrud";
import { includesNormalized } from "../../utils/text";

export default function TiposVehiculo() {
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const { tipos, loading, submitting, error, success, formMode, formOpen, selectedTipo, deleteTarget, loadTipos, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } = useTiposVehiculoCrud();
  const [filters, setFilters] = useState<{ Tipo?: string; Descripcion?: string }>({});

  const filteredTipos = useMemo(() => tipos.filter((tipo) =>
    (!filters.Tipo || includesNormalized(tipo.Tipo, filters.Tipo)) &&
    (!filters.Descripcion || includesNormalized(tipo.Descripcion, filters.Descripcion))
  ), [tipos, filters]);
  const tipoOptions = useMemo(() => Array.from(new Set(tipos.map((tipo) => tipo.Tipo).filter(Boolean))), [tipos]);
  const descripcionOptions = useMemo(() => Array.from(new Set(tipos.map((tipo) => tipo.Descripcion).filter(Boolean))), [tipos]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <TiposVehiculoPageHeader displayName={displayName} />
        <TiposVehiculoFilters loading={loading} submitting={submitting} onReload={() => void loadTipos()} onCreate={openCreateForm} onFilterChange={setFilters} tipoOptions={tipoOptions} descripcionOptions={descripcionOptions} />
        <TiposVehiculoMessage tipos={filteredTipos} totalCount={tipos.length} loading={loading} error={error} success={success} onCloseSuccess={clearSuccess} onEdit={openEditForm} onDelete={openDeleteDialog} />
      </Stack>
      <TipoVehiculoFormDialog open={formOpen} mode={formMode} tipo={selectedTipo} loading={submitting} error={error} onClose={closeForm} onSubmit={submitForm} />
      <TipoVehiculoDeleteDialog open={Boolean(deleteTarget)} tipo={deleteTarget} loading={submitting} error={error} onClose={closeDeleteDialog} onConfirm={confirmDelete} />
    </Container>
  );
}
