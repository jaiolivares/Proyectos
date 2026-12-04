import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { Vehiculo } from "../../../models/vehiculos/vehiculo";

type Props = {
  open: boolean;
  vehiculo?: Vehiculo | null;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export default function VehiculoDeleteDialog({ open, vehiculo, loading, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Eliminar vehículo</DialogTitle>
      <DialogContent>
        <Typography>{vehiculo ? `Se eliminará el vehículo #${vehiculo.Id}. Esta acción no se puede deshacer.` : "Selecciona un vehículo válido para eliminar."}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={() => void onConfirm()} color="error" variant="contained" disabled={loading || !vehiculo}>
          {loading ? "Eliminando..." : "Eliminar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
