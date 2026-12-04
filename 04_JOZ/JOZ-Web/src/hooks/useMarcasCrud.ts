import { useCallback, useEffect, useMemo, useState } from "react";
import { Marca, MarcaPayload } from "../models/vehiculos/marca";
import { IMarcaService, MarcaService } from "../services/vehiculos/marca.service";

export type MarcaFormMode = "create" | "edit";

function sortMarcas(items: Marca[]) {
  return [...items].sort((left, right) => right.Id - left.Id);
}

export function useMarcasCrud(marcaService?: IMarcaService) {
  const service = useMemo(() => marcaService ?? new MarcaService(), [marcaService]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<MarcaFormMode>("create");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedMarca, setSelectedMarca] = useState<Marca | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Marca | null>(null);

  const loadMarcas = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await service.fetchAll();
      setMarcas(sortMarcas(data));
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible cargar las marcas");
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadMarcas();
  }, [loadMarcas]);

  const openCreateForm = () => {
    setSuccess(null);
    setSelectedMarca(null);
    setFormMode("create");
    setFormOpen(true);
  };

  const openEditForm = (marca: Marca) => {
    setSuccess(null);
    setSelectedMarca(marca);
    setFormMode("edit");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (submitting) {
      return;
    }

    setFormOpen(false);
    setSelectedMarca(null);
  };

  const openDeleteDialog = (marca: Marca) => {
    setSuccess(null);
    setDeleteTarget(marca);
  };

  const closeDeleteDialog = () => {
    if (submitting) {
      return;
    }

    setDeleteTarget(null);
  };

  const submitForm = async (payload: MarcaPayload) => {
    setSubmitting(true);
    setError(null);

    try {
      if (formMode === "create") {
        const created = await service.create(payload);

        // Intentamos recargar desde servidor para obtener la lista completa.
        try {
          await loadMarcas();
        } catch {
          // Si falla la recarga, añadimos localmente la creada.
          setMarcas((prev) => sortMarcas([created, ...prev]));
        }

        setSuccess(`Marca ${created.Marca} creada correctamente.`);
      } else if (selectedMarca) {
        const updated = await service.update(selectedMarca.Id, payload);

        try {
          await loadMarcas();
          setSuccess(`Marca ${updated.Marca} actualizada correctamente.`);
        } catch {
          setMarcas((prev) => sortMarcas(prev.map((item) => (item.Id === updated.Id ? updated : item))));
          setSuccess(`Marca ${updated.Marca} actualizada correctamente.`);
        }
      }

      setFormOpen(false);
      setSelectedMarca(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible guardar la marca");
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
      setMarcas((prev) => prev.filter((item) => item.Id !== deleteTarget.Id));
      setSuccess(message || `Marca ${deleteTarget.Marca} eliminada correctamente.`);
      setDeleteTarget(null);
    } catch (requestError: any) {
      setError(requestError?.message || "No fue posible eliminar la marca");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    marcas,
    loading,
    submitting,
    error,
    success,
    formMode,
    formOpen,
    selectedMarca,
    deleteTarget,
    loadMarcas,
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
