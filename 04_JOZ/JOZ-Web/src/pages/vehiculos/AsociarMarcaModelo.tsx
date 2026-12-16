import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import MarcaModeloVehiculoDeleteDialog from "../../components/vehiculos/marcaModeloVehiculo/MarcaModeloVehiculoDeleteDialog";
import MarcaModeloVehiculoFilters from "../../components/vehiculos/marcaModeloVehiculo/MarcaModeloVehiculoFilters";
import MarcaModeloVehiculoFormDialog from "../../components/vehiculos/marcaModeloVehiculo/MarcaModeloVehiculoFormDialog";
import MarcaModeloVehiculoMessage from "../../components/vehiculos/marcaModeloVehiculo/MarcaModeloVehiculoMessage";
import MarcaModeloVehiculoPageHeader from "../../components/vehiculos/marcaModeloVehiculo/MarcaModeloVehiculoPageHeader";
import { useAuthContext } from "../../contexts/AuthContext";
import { useMarcaModeloVehiculoCrud } from "../../hooks/useMarcaModeloVehiculoCrud";
import { includesNormalized } from "../../utils/text";

type Filters = { Id?: string; IdMarca?: string; IdModelo?: string };

export default function AsociarMarcaModelo() {
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const {
    asociaciones,
    loading,
    submitting,
    error,
    success,
    formMode,
    formOpen,
    selectedAsociacion,
    deleteTarget,
    loadAsociaciones,
    openCreateForm,
    openEditForm,
    closeForm,
    openDeleteDialog,
    closeDeleteDialog,
    submitForm,
    confirmDelete,
    clearSuccess,
  } = useMarcaModeloVehiculoCrud();

  const [filters, setFilters] = useState<Filters>({});

  const filteredAsociaciones = useMemo(() => {
    const filterId = filters.Id ?? "";
    const filterMarca = filters.IdMarca ?? "";
    const filterModelo = filters.IdModelo ?? "";

    return asociaciones.filter((asociacion) => {
      if (filterId && !includesNormalized(String(asociacion.Id), filterId)) return false;
      if (
        filterMarca &&
        !includesNormalized(asociacion.Marca?.Descripcion, filterMarca) &&
        !includesNormalized(asociacion.Marca?.Marca, filterMarca) &&
        !includesNormalized(String(asociacion.IdMarca), filterMarca)
      )
        return false;
      if (
        filterModelo &&
        !includesNormalized(asociacion.Modelo?.Descripcion, filterModelo) &&
        !includesNormalized(asociacion.Modelo?.Modelo, filterModelo) &&
        !includesNormalized(String(asociacion.IdModelo), filterModelo)
      )
        return false;
      return true;
    });
  }, [asociaciones, filters]);

  const idOptions = useMemo(() => Array.from(new Set(asociaciones.map((item) => String(item.Id)))), [asociaciones]);
  const marcaOptions = useMemo(
    () => Array.from(new Set(asociaciones.map((item) => item.Marca?.Descripcion || item.Marca?.Marca || String(item.IdMarca)))),
    [asociaciones],
  );
  const modeloOptions = useMemo(
    () => Array.from(new Set(asociaciones.map((item) => item.Modelo?.Descripcion || item.Modelo?.Modelo || String(item.IdModelo)))),
    [asociaciones],
  );

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <MarcaModeloVehiculoPageHeader displayName={displayName} />

        <MarcaModeloVehiculoFilters
          loading={loading}
          submitting={submitting}
          onReload={() => void loadAsociaciones()}
          onCreate={openCreateForm}
          onFilterChange={setFilters}
          idOptions={idOptions}
          marcaOptions={marcaOptions}
          modeloOptions={modeloOptions}
        />

        <MarcaModeloVehiculoMessage
          asociaciones={filteredAsociaciones}
          totalCount={asociaciones.length}
          loading={loading}
          error={error}
          success={success}
          onCloseSuccess={clearSuccess}
          onEdit={openEditForm}
          onDelete={openDeleteDialog}
        />
      </Stack>

      <MarcaModeloVehiculoFormDialog
        open={formOpen}
        mode={formMode}
        item={selectedAsociacion}
        loading={submitting}
        onClose={closeForm}
        onSubmit={submitForm}
      />

      <MarcaModeloVehiculoDeleteDialog
        open={Boolean(deleteTarget)}
        asociacion={deleteTarget}
        loading={submitting}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </Container>
  );
}
