import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useEffect, useMemo, useState } from "react";
import { Modelo, ModeloPayload } from "../../../models/vehiculos/modelo";
import { TipoVehiculo } from "../../../models/vehiculos/tipoVehiculo";
import { TipoVehiculoService } from "../../../services/vehiculos/tipoVehiculo.service";

type ModeloFormValues = {
  IdTipoVehiculo: string;
  Modelo: string;
  Descripcion: string;
};

type Props = {
  open: boolean;
  mode: "create" | "edit";
  modelo?: Modelo | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: ModeloPayload) => Promise<void>;
};

const emptyForm: ModeloFormValues = {
  IdTipoVehiculo: "",
  Modelo: "",
  Descripcion: "",
};

function mapModeloToFormValues(modelo?: Modelo | null): ModeloFormValues {
  if (!modelo) {
    return emptyForm;
  }

  return {
    IdTipoVehiculo: String(modelo.IdTipoVehiculo),
    Modelo: modelo.Modelo,
    Descripcion: modelo.Descripcion,
  };
}

export default function ModeloFormDialog({ open, mode, modelo, loading, onClose, onSubmit }: Props) {
  const tipoVehiculoService = useMemo(() => new TipoVehiculoService(), []);
  const [formValues, setFormValues] = useState<ModeloFormValues>(emptyForm);
  const [tiposVehiculo, setTiposVehiculo] = useState<TipoVehiculo[]>([]);
  const [loadingTipos, setLoadingTipos] = useState(false);
  const [tiposError, setTiposError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFormValues(mapModeloToFormValues(modelo));
    }
  }, [open, modelo]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;
    setLoadingTipos(true);
    setTiposVehiculo([]);
    setTiposError(null);

    const loadTipos = async () => {
      try {
        const data = await tipoVehiculoService.fetchAll();
        if (active) {
          setTiposVehiculo([...data].sort((left, right) => left.Tipo.localeCompare(right.Tipo, "es")));
        }
      } catch (error: unknown) {
        if (active) {
          setTiposError(error instanceof Error ? error.message : "No fue posible cargar los tipos de vehículo");
        }
      } finally {
        if (active) {
          setLoadingTipos(false);
        }
      }
    };

    void loadTipos();
    return () => { active = false; };
  }, [open, tipoVehiculoService]);

  const handleChange = (field: keyof ModeloFormValues) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const tipoVehiculo = Number(formValues.IdTipoVehiculo);
  const selectedTipo = tiposVehiculo.find((tipo) => tipo.Id === tipoVehiculo) ?? null;
  const selectedTipoIsMissing = formValues.IdTipoVehiculo !== "" && !loadingTipos && !tiposError && !selectedTipo;
  const formIsInvalid = !selectedTipo || loadingTipos || !formValues.Modelo.trim() || !formValues.Descripcion.trim();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (formIsInvalid) {
      return;
    }

    await onSubmit({
      IdTipoVehiculo: tipoVehiculo,
      Modelo: formValues.Modelo.trim(),
      Descripcion: formValues.Descripcion.trim(),
    });
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{mode === "create" ? "Agregar modelo" : "Editar modelo"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {tiposError && <Alert severity="error">{tiposError}</Alert>}
            <Autocomplete
              options={tiposVehiculo}
              value={selectedTipo}
              loading={loadingTipos}
              disabled={loadingTipos || tiposVehiculo.length === 0}
              isOptionEqualToValue={(option, value) => option.Id === value.Id}
              getOptionLabel={(option) => option.Tipo}
              noOptionsText="No hay tipos de vehículo disponibles"
              loadingText="Cargando tipos de vehículo..."
              onChange={(_, value) => {
                setFormValues((prev) => ({
                  ...prev,
                  IdTipoVehiculo: value ? String(value.Id) : "",
                }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Tipo de vehículo"
                  required
                  error={selectedTipoIsMissing}
                  helperText={loadingTipos ? "Cargando tipos de vehículo..." : tiposError ? "" : tiposVehiculo.length === 0 ? "No hay tipos de vehículo disponibles desde la API" : selectedTipoIsMissing ? "El tipo de vehículo seleccionado ya no existe en la API" : ""}
                />
              )}
            />
            <TextField label="Modelo" value={formValues.Modelo} onChange={handleChange("Modelo")} required fullWidth />
            <TextField label="Descripción" value={formValues.Descripcion} onChange={handleChange("Descripcion")} required fullWidth multiline minRows={3} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || formIsInvalid}>
            {loading ? "Guardando..." : mode === "create" ? "Crear" : "Guardar cambios"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
