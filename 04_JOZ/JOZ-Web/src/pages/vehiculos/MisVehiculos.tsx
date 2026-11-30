import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import CrudPageHeader from "../../components/vehiculos/shared/CrudPageHeader";
import DeleteDialog from "../../components/vehiculos/shared/DeleteDialog";
import VehiculoFormDialog from "../../components/vehiculos/vehiculos/VehiculoFormDialog";
import VehiculosFilters, { VehiculoFilters } from "../../components/vehiculos/vehiculos/VehiculosFilters";
import VehiculosMessage from "../../components/vehiculos/vehiculos/VehiculosMessage";
import { useAuthContext } from "../../contexts/AuthContext";
import { useVehiculosCrud } from "../../hooks/useVehiculosCrud";
import { formatDateLabel } from "../../components/vehiculos/shared/formatters";
import { includesNormalized } from "../../utils/text";

export default function MisVehiculos() {
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const { items, loading, submitting, error, success, formMode, formOpen, selectedItem, deleteTarget, loadItems, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } =
    useVehiculosCrud();

  const [filters, setFilters] = useState<VehiculoFilters>({});

  const filteredItems = useMemo(() => {
    const fId = filters.Id ?? "";
    const fMarcaModelo = filters.MarcaModelo ?? "";
    const fAno = filters.Ano ?? "";
    const fMotor = filters.Motor ?? "";
    const fChasis = filters.Chasis ?? "";
    const fColor = filters.Color ?? "";
    const fFecha = filters.FechaCompra ?? "";
    const fMonto = (filters.MontoCompra ?? "").replace(/\D/g, "");
    const fVendido = filters.Vendido ?? "";

    return items.filter((v) => {
      if (fId && !includesNormalized(String(v.Id), fId)) return false;
      if (fMarcaModelo && !includesNormalized(`${v.Marca?.Marca ?? ""} ${v.Modelo?.Modelo ?? ""}`, fMarcaModelo)) return false;
      if (fAno && !includesNormalized(String(v.Ano), fAno)) return false;
      if (fMotor && !includesNormalized(v.NumeroMotor, fMotor)) return false;
      if (fChasis && !includesNormalized(v.NumeroChasis, fChasis)) return false;
      if (fColor && !includesNormalized(v.Color, fColor)) return false;
      if (fFecha && !includesNormalized(formatDateLabel(v.FechaCompra), fFecha)) return false;
      if (fMonto && !String(v.MontoCompra ?? "").includes(fMonto)) return false;
      if (fVendido && (fVendido === "Sí") !== Boolean(v.Vendido)) return false;
      return true;
    });
  }, [items, filters]);

  const uniqueOptions = (values: (string | null | undefined)[]) => Array.from(new Set(values.filter((value): value is string => Boolean(value))));

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <CrudPageHeader title="Vehículos" description="Administra los vehículos registrados en tu API." displayName={displayName} />
        <VehiculosFilters
          loading={loading}
          submitting={submitting}
          onReload={() => void loadItems()}
          onCreate={openCreateForm}
          onFilterChange={setFilters}
          marcaModeloOptions={uniqueOptions(items.map((i) => [i.Marca?.Marca, i.Modelo?.Modelo].filter(Boolean).join(" ")))}
          anoOptions={uniqueOptions(items.map((i) => String(i.Ano)))}
          motorOptions={uniqueOptions(items.map((i) => i.NumeroMotor))}
          chasisOptions={uniqueOptions(items.map((i) => i.NumeroChasis))}
          colorOptions={uniqueOptions(items.map((i) => i.Color))}
        />

        <VehiculosMessage vehiculos={filteredItems} totalCount={items.length} loading={loading} error={error} success={success} onCloseSuccess={clearSuccess} onEdit={openEditForm} onDelete={openDeleteDialog} />
      </Stack>

      <VehiculoFormDialog open={formOpen} mode={formMode} vehiculo={selectedItem} loading={submitting} onClose={closeForm} onSubmit={submitForm} />

      <DeleteDialog
        open={Boolean(deleteTarget)}
        title="Eliminar vehículo"
        item={deleteTarget}
        loading={submitting}
        getDescription={(item) => (item ? `Se eliminará el vehículo #${item.Id}. Esta acción no se puede deshacer.` : "Selecciona un vehículo válido para eliminar.")}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </Container>
  );
}
