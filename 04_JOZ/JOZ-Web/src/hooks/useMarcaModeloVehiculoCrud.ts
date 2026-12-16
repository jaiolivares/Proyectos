import { useCallback, useEffect, useMemo, useState } from "react";
import { MarcaModeloVehiculo, MarcaModeloVehiculoPayload } from "../models/vehiculos/marcaModeloVehiculo";
import { IMarcaModeloVehiculoService, MarcaModeloVehiculoService } from "../services/vehiculos/marcaModeloVehiculo.service";

export type MarcaModeloVehiculoFormMode = "create" | "edit";

function sortAsociaciones(items: MarcaModeloVehiculo[]) {
  return [...items].sort((left, right) => right.Id - left.Id);
}

export function useMarcaModeloVehiculoCrud(resourceService?: IMarcaModeloVehiculoService) {
  const service = useMemo(() => resourceService ?? new MarcaModeloVehiculoService(), [resourceService]);
  const [asociaciones, setAsociaciones] = useState<MarcaModeloVehiculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<MarcaModeloVehiculoFormMode>("create");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedAsociacion, setSelectedAsociacion] = useState<MarcaModeloVehiculo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MarcaModeloVehiculo | null>(null);

  const loadAsociaciones = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await service.fetchAll();
      setAsociaciones(sortAsociaciones(data));
      return true;
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible cargar las asociaciones de marca y modelo");
      return false;
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadAsociaciones();
  }, [loadAsociaciones]);

  const openCreateForm = () => {
    setSuccess(null);
    setSelectedAsociacion(null);
    setFormMode("create");
    setFormOpen(true);
  };

  const openEditForm = (asociacion: MarcaModeloVehiculo) => {
    setSuccess(null);
    setSelectedAsociacion(asociacion);
    setFormMode("edit");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (submitting) return;

    setFormOpen(false);
    setSelectedAsociacion(null);
  };

  const openDeleteDialog = (asociacion: MarcaModeloVehiculo) => {
    setSuccess(null);
    setDeleteTarget(asociacion);
  };

  const closeDeleteDialog = () => {
    if (submitting) return;

    setDeleteTarget(null);
  };

  const submitForm = async (payload: MarcaModeloVehiculoPayload) => {
    setSubmitting(true);
    setError(null);

    try {
      if (formMode === "create") {
        const created = await service.create(payload);
        const reloaded = await loadAsociaciones();
        if (!reloaded) {
          setAsociaciones((prev) => sortAsociaciones([created, ...prev]));
        }
        setSuccess(`Asociación #${created.Id} creada correctamente.`);
      } else if (selectedAsociacion) {
        const updated = await service.update(selectedAsociacion.Id, payload);
        const reloaded = await loadAsociaciones();
        if (!reloaded) {
          setAsociaciones((prev) => sortAsociaciones(prev.map((item) => (item.Id === updated.Id ? updated : item))));
        }
        setSuccess(`Asociación #${updated.Id} actualizada correctamente.`);
      }

      setFormOpen(false);
      setSelectedAsociacion(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible guardar la asociación");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setSubmitting(true);
    setError(null);

    try {
      const message = await service.remove(deleteTarget.Id);
      setAsociaciones((prev) => prev.filter((item) => item.Id !== deleteTarget.Id));
      setSuccess(message || `Asociación #${deleteTarget.Id} eliminada correctamente.`);
      setDeleteTarget(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible eliminar la asociación");
    } finally {
      setSubmitting(false);
    }
  };

  return {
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
    clearSuccess: () => setSuccess(null),
  };
}
