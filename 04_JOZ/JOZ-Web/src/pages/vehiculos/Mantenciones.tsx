import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import MantencionDetallesDialog from "../../components/vehiculos/mantencionDetalles/MantencionDetallesDialog";
import MantencionDeleteDialog from "../../components/vehiculos/mantenciones/MantencionDeleteDialog";
import MantencionFormDialog from "../../components/vehiculos/mantenciones/MantencionFormDialog";
import MantencionesFilters, { MantencionesFiltersValue } from "../../components/vehiculos/mantenciones/MantencionesFilters";
import MantencionesMessage from "../../components/vehiculos/mantenciones/MantencionesMessage";
import MantencionesPageHeader from "../../components/vehiculos/mantenciones/MantencionesPageHeader";
import { formatCurrency, formatDateLabel } from "../../components/vehiculos/shared/formatters";
import { useAuthContext } from "../../contexts/AuthContext";
import { useMantencionesCrud } from "../../hooks/useMantencionesCrud";
import { Mantencion } from "../../models/vehiculos/mantencion";
import { includesNormalized } from "../../utils/text";

function vehiculoLabel(mantencion: Mantencion) {
  return [mantencion.Vehiculo?.Marca, mantencion.Vehiculo?.Modelo, `#${mantencion.IdVehiculo}`].filter(Boolean).join(" ");
}

function tallerLabel(mantencion: Mantencion) {
  return [mantencion.Taller?.Nombre, `#${mantencion.IdTaller}`].filter(Boolean).join(" ");
}

export default function Mantenciones() {
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const {
    mantenciones,
    loading,
    submitting,
    error,
    success,
    formMode,
    formOpen,
    selectedMantencion,
    deleteTarget,
    loadMantenciones,
    openCreateForm,
    openEditForm,
    closeForm,
    openDeleteDialog,
    closeDeleteDialog,
    submitForm,
    confirmDelete,
    clearSuccess,
  } = useMantencionesCrud();
  const [filters, setFilters] = useState<MantencionesFiltersValue>({});
  const [detailTarget, setDetailTarget] = useState<Mantencion | null>(null);

  const filteredMantenciones = useMemo(() => {
    return mantenciones.filter((mantencion) => {
      if (filters.Servicio && !includesNormalized(mantencion.Servicio, filters.Servicio)) return false;
      if (filters.IdVehiculo && !includesNormalized(vehiculoLabel(mantencion), filters.IdVehiculo)) return false;
      if (filters.IdTaller && !includesNormalized(tallerLabel(mantencion), filters.IdTaller)) return false;
      if (filters.Fecha && !includesNormalized(`${formatDateLabel(mantencion.Fecha)} ${mantencion.Fecha}`, filters.Fecha)) return false;
      if (filters.MontoTotal && !includesNormalized(`${mantencion.MontoTotal} ${formatCurrency(mantencion.MontoTotal)}`, filters.MontoTotal)) return false;
      if (filters.Kilometraje && !includesNormalized(mantencion.Kilometraje == null ? "" : String(mantencion.Kilometraje), filters.Kilometraje)) return false;
      if (filters.Boleta && !includesNormalized(mantencion.Boleta ?? "", filters.Boleta)) return false;
      return true;
    });
  }, [mantenciones, filters]);

  const servicioOptions = useMemo(() => Array.from(new Set(mantenciones.map((mantencion) => mantencion.Servicio).filter(Boolean))), [mantenciones]);
  const vehiculoOptions = useMemo(() => Array.from(new Set(mantenciones.map(vehiculoLabel))), [mantenciones]);
  const tallerOptions = useMemo(() => Array.from(new Set(mantenciones.map(tallerLabel))), [mantenciones]);
  const idOptions = useMemo(() => Array.from(new Set(mantenciones.map((mantencion) => String(mantencion.Id)))), [mantenciones]);
  const fechaOptions = useMemo(() => Array.from(new Set(mantenciones.map((mantencion) => formatDateLabel(mantencion.Fecha)))), [mantenciones]);
  const montoOptions = useMemo(() => Array.from(new Set(mantenciones.map((mantencion) => String(mantencion.MontoTotal)))), [mantenciones]);
  const kilometrajeOptions = useMemo(() => Array.from(new Set(mantenciones.filter((mantencion) => mantencion.Kilometraje != null).map((mantencion) => String(mantencion.Kilometraje)))), [mantenciones]);
  const boletaOptions = useMemo(() => Array.from(new Set(mantenciones.map((mantencion) => mantencion.Boleta).filter((value): value is string => Boolean(value)))), [mantenciones]);
  const usuarioOptions = useMemo(() => Array.from(new Set(mantenciones.map((mantencion) => String(mantencion.IdUsuarioCreacion)))), [mantenciones]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <MantencionesPageHeader displayName={displayName} />

        <MantencionesFilters
          loading={loading}
          submitting={submitting}
          onReload={() => void loadMantenciones()}
          onCreate={openCreateForm}
          onFilterChange={setFilters}
          servicioOptions={servicioOptions}
          vehiculoOptions={vehiculoOptions}
          tallerOptions={tallerOptions}
          fechaOptions={fechaOptions}
          montoOptions={montoOptions}
          kilometrajeOptions={kilometrajeOptions}
          boletaOptions={boletaOptions}
        />

        <MantencionesMessage
          mantenciones={filteredMantenciones}
          totalCount={mantenciones.length}
          loading={loading}
          error={error}
          success={success}
          onCloseSuccess={clearSuccess}
          onEdit={openEditForm}
          onDelete={openDeleteDialog}
          onViewDetails={setDetailTarget}
        />
      </Stack>

      <MantencionFormDialog open={formOpen} mode={formMode} mantencion={selectedMantencion} userId={user?.Id} loading={submitting} onClose={closeForm} onSubmit={submitForm} />

      <MantencionDeleteDialog open={Boolean(deleteTarget)} mantencion={deleteTarget} loading={submitting} onClose={closeDeleteDialog} onConfirm={confirmDelete} />

      {detailTarget && <MantencionDetallesDialog mantencion={detailTarget} onClose={() => setDetailTarget(null)} />}
    </Container>
  );
}
