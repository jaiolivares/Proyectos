import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { TipoVehiculo } from "../../../models/vehiculos/tipoVehiculo";

type Props = {
  open: boolean;
  tipo?: TipoVehiculo | null;
  loading?: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export default function TipoVehiculoDeleteDialog({ open, tipo, loading, error, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Eliminar tipo de vehículo</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Typography>{tipo ? `Se eliminará el tipo de vehículo: ${tipo.Tipo}. Esta acción no se puede deshacer.` : "Selecciona un tipo de vehículo válido para eliminar."}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancelar</Button>
        <Button onClick={() => void onConfirm()} color="error" variant="contained" disabled={loading || !tipo}>{loading ? "Eliminando..." : "Eliminar"}</Button>
      </DialogActions>
    </Dialog>
  );
}
