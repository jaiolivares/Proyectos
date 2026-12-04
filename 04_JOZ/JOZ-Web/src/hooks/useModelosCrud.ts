import { useCallback, useEffect, useMemo, useState } from "react";
import { Modelo, ModeloPayload } from "../models/vehiculos/modelo";
import { IModeloService, ModeloService } from "../services/vehiculos/modelo.service";

export type ModeloFormMode = "create" | "edit";

function sortModelos(items: Modelo[]) {
  return [...items].sort((left, right) => right.Id - left.Id);
}

export function useModelosCrud(modeloService?: IModeloService) {
  const service = useMemo(() => modeloService ?? new ModeloService(), [modeloService]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<ModeloFormMode>("create");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedModelo, setSelectedModelo] = useState<Modelo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Modelo | null>(null);

  const loadModelos = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await service.fetchAll();
      setModelos(sortModelos(data));
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible cargar los modelos");
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadModelos();
  }, [loadModelos]);

  const openCreateForm = () => {
    setSuccess(null);
    setSelectedModelo(null);
    setFormMode("create");
    setFormOpen(true);
  };

  const openEditForm = (modelo: Modelo) => {
    setSuccess(null);
    setSelectedModelo(modelo);
    setFormMode("edit");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (submitting) {
      return;
    }

    setFormOpen(false);
    setSelectedModelo(null);
  };

  const openDeleteDialog = (modelo: Modelo) => {
    setSuccess(null);
    setDeleteTarget(modelo);
  };

  const closeDeleteDialog = () => {
    if (submitting) {
      return;
    }

    setDeleteTarget(null);
  };

  const submitForm = async (payload: ModeloPayload) => {
    setSubmitting(true);
    setError(null);

    try {
      if (formMode === "create") {
        const created = await service.create(payload);

        // Intentamos recargar desde servidor para obtener la lista completa.
        try {
          await loadModelos();
        } catch {
          // Si falla la recarga, añadimos localmente el creado.
          setModelos((prev) => sortModelos([created, ...prev]));
        }

        setSuccess(`Modelo ${created.Modelo} creado correctamente.`);
      } else if (selectedModelo) {
        const updated = await service.update(selectedModelo.Id, payload);

        try {
          await loadModelos();
          setSuccess(`Modelo ${updated.Modelo} actualizado correctamente.`);
        } catch {
          setModelos((prev) => sortModelos(prev.map((item) => (item.Id === updated.Id ? updated : item))));
          setSuccess(`Modelo ${updated.Modelo} actualizado correctamente.`);
        }
      }

      setFormOpen(false);
      setSelectedModelo(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible guardar el modelo");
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
      setModelos((prev) => prev.filter((item) => item.Id !== deleteTarget.Id));
      setSuccess(message || `Modelo ${deleteTarget.Modelo} eliminado correctamente.`);
      setDeleteTarget(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible eliminar el modelo");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    modelos,
    loading,
    submitting,
    error,
    success,
    formMode,
    formOpen,
    selectedModelo,
    deleteTarget,
    loadModelos,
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
