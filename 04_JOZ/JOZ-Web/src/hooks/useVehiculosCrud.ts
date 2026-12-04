import { useCallback, useEffect, useMemo, useState } from "react";
import { Vehiculo, VehiculoPayload } from "../models/vehiculos/vehiculo";
import { IVehiculoService, VehiculoService } from "../services/vehiculos/vehiculo.service";

export type VehiculoFormMode = "create" | "edit";

function sortVehiculos(items: Vehiculo[]) {
  return [...items].sort((left, right) => right.Id - left.Id);
}

export function useVehiculosCrud(vehiculoService?: IVehiculoService) {
  const service = useMemo(() => vehiculoService ?? new VehiculoService(), [vehiculoService]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<VehiculoFormMode>("create");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedVehiculo, setSelectedVehiculo] = useState<Vehiculo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehiculo | null>(null);

  const loadVehiculos = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await service.fetchAll();
      setVehiculos(sortVehiculos(data));
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible cargar los vehículos");
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadVehiculos();
  }, [loadVehiculos]);

  const openCreateForm = () => {
    setSuccess(null);
    setSelectedVehiculo(null);
    setFormMode("create");
    setFormOpen(true);
  };

  const openEditForm = (vehiculo: Vehiculo) => {
    setSuccess(null);
    setSelectedVehiculo(vehiculo);
    setFormMode("edit");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (submitting) {
      return;
    }

    setFormOpen(false);
    setSelectedVehiculo(null);
  };

  const openDeleteDialog = (vehiculo: Vehiculo) => {
    setSuccess(null);
    setDeleteTarget(vehiculo);
  };

  const closeDeleteDialog = () => {
    if (submitting) {
      return;
    }

    setDeleteTarget(null);
  };

  const submitForm = async (payload: VehiculoPayload) => {
    setSubmitting(true);
    setError(null);

    try {
      if (formMode === "create") {
        const created = await service.create(payload);

        // Recargamos desde el servidor para obtener las relaciones `Marca` y `Modelo` completas.
        try {
          await loadVehiculos();
        } catch {
          setVehiculos((prev) => sortVehiculos([created, ...prev]));
        }

        setSuccess(`Vehículo #${created.Id} creado correctamente.`);
      } else if (selectedVehiculo) {
        const updated = await service.update(selectedVehiculo.Id, payload);

        try {
          await loadVehiculos();
          setSuccess(`Vehículo #${updated.Id} actualizado correctamente.`);
        } catch {
          const merged = { ...updated } as typeof updated;
          if (!merged.Marca && selectedVehiculo.Marca) {
            merged.Marca = selectedVehiculo.Marca;
          }
          if (!merged.Modelo && selectedVehiculo.Modelo) {
            merged.Modelo = selectedVehiculo.Modelo;
          }
          setVehiculos((prev) => sortVehiculos(prev.map((item) => (item.Id === merged.Id ? merged : item))));
          setSuccess(`Vehículo #${merged.Id} actualizado correctamente.`);
        }
      }

      setFormOpen(false);
      setSelectedVehiculo(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible guardar el vehículo");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const message = await service.remove(deleteTarget.Id);
      setVehiculos((prev) => prev.filter((item) => item.Id !== deleteTarget.Id));
      setSuccess(message || `Vehículo #${deleteTarget.Id} eliminado correctamente.`);
      setDeleteTarget(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible eliminar el vehículo");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    vehiculos,
    loading,
    submitting,
    error,
    success,
    formMode,
    formOpen,
    selectedVehiculo,
    deleteTarget,
    loadVehiculos,
    openCreateForm,
    openEditForm,
    closeForm,
    openDeleteDialog,
    closeDeleteDialog,
    submitForm,
    confirmDelete,
    clearSuccess: () => setSuccess(null),
  };
}
