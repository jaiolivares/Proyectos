import { useCallback, useEffect, useMemo, useState } from "react";
import { Mantencion, MantencionPayload } from "../models/vehiculos/mantencion";
import { IMantencionService, MantencionService } from "../services/vehiculos/mantencion.service";

export type MantencionFormMode = "create" | "edit";

function sortMantenciones(items: Mantencion[]) {
  return [...items].sort((left, right) => right.Id - left.Id);
}

export function useMantencionesCrud(mantencionService?: IMantencionService) {
  const service = useMemo(() => mantencionService ?? new MantencionService(), [mantencionService]);
  const [mantenciones, setMantenciones] = useState<Mantencion[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<MantencionFormMode>("create");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedMantencion, setSelectedMantencion] = useState<Mantencion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Mantencion | null>(null);

  const loadMantenciones = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await service.fetchAll();
      setMantenciones(sortMantenciones(data));
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible cargar las mantenciones");
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadMantenciones();
  }, [loadMantenciones]);

  const openCreateForm = () => {
    setSuccess(null);
    setSelectedMantencion(null);
    setFormMode("create");
    setFormOpen(true);
  };

  const openEditForm = (mantencion: Mantencion) => {
    setSuccess(null);
    setSelectedMantencion(mantencion);
    setFormMode("edit");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (submitting) {
      return;
    }

    setFormOpen(false);
    setSelectedMantencion(null);
  };

  const openDeleteDialog = (mantencion: Mantencion) => {
    setSuccess(null);
    setDeleteTarget(mantencion);
  };

  const closeDeleteDialog = () => {
    if (submitting) {
      return;
    }

    setDeleteTarget(null);
  };

  const refreshAfterSave = async (fallback: Mantencion[]) => {
    try {
      const data = await service.fetchAll();
      setMantenciones(sortMantenciones(data));
    } catch (requestError: any) {
      setMantenciones(sortMantenciones(fallback));
      setError(requestError?.message || "No fue posible recargar las mantenciones");
    }
  };

  const submitForm = async (payload: MantencionPayload) => {
    setSubmitting(true);
    setError(null);

    try {
      if (formMode === "create") {
        const created = await service.create(payload);
        await refreshAfterSave([created, ...mantenciones]);
        setSuccess(`Mantención #${created.Id} creada correctamente.`);
      } else if (selectedMantencion) {
        const updated = await service.update(selectedMantencion.Id, payload);
        await refreshAfterSave(mantenciones.map((item) => (item.Id === updated.Id ? updated : item)));
        setSuccess(`Mantención #${updated.Id} actualizada correctamente.`);
      }

      setFormOpen(false);
      setSelectedMantencion(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible guardar la mantención");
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
      setMantenciones((prev) => prev.filter((item) => item.Id !== deleteTarget.Id));
      setSuccess(message || `Mantención #${deleteTarget.Id} eliminada correctamente.`);
      setDeleteTarget(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible eliminar la mantención");
    } finally {
      setSubmitting(false);
    }
  };

  return {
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
    clearSuccess: () => setSuccess(null),
  };
}
