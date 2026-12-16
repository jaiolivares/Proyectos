import { useCallback, useEffect, useMemo, useState } from "react";
import { TipoVehiculo, TipoVehiculoPayload } from "../models/vehiculos/tipoVehiculo";
import { ITipoVehiculoService, TipoVehiculoService } from "../services/vehiculos/tipoVehiculo.service";

export type TipoVehiculoFormMode = "create" | "edit";

function sortTipos(items: TipoVehiculo[]) {
  return [...items].sort((left, right) => right.Id - left.Id);
}

export function useTiposVehiculoCrud(tipoVehiculoService?: ITipoVehiculoService) {
  const service = useMemo(() => tipoVehiculoService ?? new TipoVehiculoService(), [tipoVehiculoService]);
  const [tipos, setTipos] = useState<TipoVehiculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<TipoVehiculoFormMode>("create");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedTipo, setSelectedTipo] = useState<TipoVehiculo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TipoVehiculo | null>(null);

  const loadTipos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTipos(sortTipos(await service.fetchAll()));
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : "No fue posible cargar los tipos de vehículo");
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadTipos();
  }, [loadTipos]);

  const openCreateForm = () => {
    setError(null);
    setSuccess(null);
    setSelectedTipo(null);
    setFormMode("create");
    setFormOpen(true);
  };
  const openEditForm = (tipo: TipoVehiculo) => {
    setError(null);
    setSuccess(null);
    setSelectedTipo(tipo);
    setFormMode("edit");
    setFormOpen(true);
  };
  const closeForm = () => {
    if (submitting) return;
    setFormOpen(false);
    setSelectedTipo(null);
  };
  const openDeleteDialog = (tipo: TipoVehiculo) => {
    setError(null);
    setSuccess(null);
    setDeleteTarget(tipo);
  };
  const closeDeleteDialog = () => {
    if (submitting) return;
    setDeleteTarget(null);
  };

  const submitForm = async (payload: TipoVehiculoPayload) => {
    setSubmitting(true);
    setError(null);
    try {
      let saved: TipoVehiculo;
      if (formMode === "create") {
        saved = await service.create(payload);
      } else if (selectedTipo) {
        saved = await service.update(selectedTipo.Id, payload);
      } else {
        throw new Error("Selecciona un tipo de vehículo válido para editar.");
      }
      setTipos((previous) => sortTipos([saved, ...previous.filter((item) => item.Id !== saved.Id)]));
      setSuccess(`Tipo de vehículo ${saved.Tipo} ${formMode === "create" ? "creado" : "actualizado"} correctamente.`);
      setFormOpen(false);
      setSelectedTipo(null);
      await loadTipos();
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : "No fue posible guardar el tipo de vehículo");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await service.remove(deleteTarget.Id);
      setTipos((previous) => previous.filter((item) => item.Id !== deleteTarget.Id));
      setSuccess(result === "OK" ? `Tipo de vehículo ${deleteTarget.Tipo} eliminado correctamente.` : result);
      setDeleteTarget(null);
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : "No fue posible eliminar el tipo de vehículo");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    tipos, loading, submitting, error, success, formMode, formOpen, selectedTipo, deleteTarget,
    loadTipos, openCreateForm, openEditForm, closeForm, openDeleteDialog, closeDeleteDialog,
    submitForm, confirmDelete, clearSuccess: () => setSuccess(null),
  };
}
