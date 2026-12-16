import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";
import { TipoVehiculo, TipoVehiculoPayload } from "../../../models/vehiculos/tipoVehiculo";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  tipo?: TipoVehiculo | null;
  loading?: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: TipoVehiculoPayload) => Promise<void>;
};

const emptyForm: TipoVehiculoPayload = { Tipo: "", Descripcion: "" };

export default function TipoVehiculoFormDialog({ open, mode, tipo, loading, error, onClose, onSubmit }: Props) {
  const [formValues, setFormValues] = useState<TipoVehiculoPayload>(emptyForm);

  useEffect(() => {
    if (open) setFormValues(tipo ? { Tipo: tipo.Tipo, Descripcion: tipo.Descripcion } : emptyForm);
  }, [open, tipo]);

  const handleChange = (field: keyof TipoVehiculoPayload) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues((previous) => ({ ...previous, [field]: event.target.value }));
  };
  const formIsInvalid = !formValues.Tipo.trim() || formValues.Tipo.trim().length > 20 || formValues.Descripcion.trim().length > 60;
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (formIsInvalid) return;
    await onSubmit({ Tipo: formValues.Tipo.trim(), Descripcion: formValues.Descripcion.trim() });
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{mode === "create" ? "Agregar tipo de vehículo" : "Editar tipo de vehículo"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Tipo" value={formValues.Tipo} onChange={handleChange("Tipo")} required fullWidth inputProps={{ maxLength: 20 }} />
            <TextField label="Descripción" value={formValues.Descripcion} onChange={handleChange("Descripcion")} fullWidth multiline minRows={2} inputProps={{ maxLength: 60 }} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading || formIsInvalid}>{loading ? "Guardando..." : mode === "create" ? "Crear" : "Guardar cambios"}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
