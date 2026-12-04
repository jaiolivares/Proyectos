import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { useMemo, useState } from "react";
import { formatDateLabel } from "../../components/vehiculos/shared/formatters";
import VehiculoDeleteDialog from "../../components/vehiculos/vehiculos/VehiculoDeleteDialog";
import VehiculoFormDialog from "../../components/vehiculos/vehiculos/VehiculoFormDialog";
import VehiculosFilters, { VehiculoFilters } from "../../components/vehiculos/vehiculos/VehiculosFilters";
import VehiculosMessage from "../../components/vehiculos/vehiculos/VehiculosMessage";
import VehiculosPageHeader from "../../components/vehiculos/vehiculos/VehiculosPageHeader";
import { useAuthContext } from "../../contexts/AuthContext";
import { useVehiculosCrud } from "../../hooks/useVehiculosCrud";
import { includesNormalized } from "../../utils/text";

export default function MisVehiculos() {
  const { user } = useAuthContext();
  const displayName = user?.Nombre || user?.NombreUsuario || user?.Email;
  const { vehiculos, loading, submitting, error, success, formMode, formOpen, selectedVehiculo, deleteTarget, loadVehiculos, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog, submitForm, confirmDelete, clearSuccess } =
    useVehiculosCrud();

  const [filters, setFilters] = useState<VehiculoFilters>({});

  const filteredVehiculos = useMemo(() => {
    const fId = filters.Id ?? "";
    const fMarcaModelo = filters.MarcaModelo ?? "";
    const fAno = filters.Ano ?? "";
    const fMotor = filters.Motor ?? "";
    const fChasis = filters.Chasis ?? "";
    const fColor = filters.Color ?? "";
    const fFecha = filters.FechaCompra ?? "";
    const fMonto = (filters.MontoCompra ?? "").replace(/\D/g, "");
    const fVendido = filters.Vendido ?? "";

    return vehiculos.filter((v) => {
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
  }, [vehiculos, filters]);

  const marcaModeloOptions = useMemo(() => Array.from(new Set(vehiculos.map((v) => [v.Marca?.Marca, v.Modelo?.Modelo].filter(Boolean).join(" ")).filter(Boolean))), [vehiculos]);
  const anoOptions = useMemo(() => Array.from(new Set(vehiculos.map((v) => String(v.Ano)).filter(Boolean))), [vehiculos]);
  const motorOptions = useMemo(() => Array.from(new Set(vehiculos.map((v) => v.NumeroMotor).filter(Boolean))), [vehiculos]);
  const chasisOptions = useMemo(() => Array.from(new Set(vehiculos.map((v) => v.NumeroChasis).filter(Boolean))), [vehiculos]);
  const colorOptions = useMemo(() => Array.from(new Set(vehiculos.map((v) => v.Color).filter(Boolean))), [vehiculos]);

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={3}>
        <VehiculosPageHeader displayName={displayName} />

        <VehiculosFilters
          loading={loading}
          submitting={submitting}
          onReload={() => void loadVehiculos()}
          onCreate={openCreateForm}
          onFilterChange={(f) => setFilters(f)}
          marcaModeloOptions={marcaModeloOptions}
          anoOptions={anoOptions}
          motorOptions={motorOptions}
          chasisOptions={chasisOptions}
          colorOptions={colorOptions}
        />

        <VehiculosMessage vehiculos={filteredVehiculos} totalCount={vehiculos.length} loading={loading} error={error} success={success} onCloseSuccess={clearSuccess} onEdit={openEditForm} onDelete={openDeleteDialog} />
      </Stack>

      <VehiculoFormDialog open={formOpen} mode={formMode} vehiculo={selectedVehiculo} loading={submitting} onClose={closeForm} onSubmit={submitForm} />

      <VehiculoDeleteDialog open={Boolean(deleteTarget)} vehiculo={deleteTarget} loading={submitting} onClose={closeDeleteDialog} onConfirm={confirmDelete} />
    </Container>
  );
}
