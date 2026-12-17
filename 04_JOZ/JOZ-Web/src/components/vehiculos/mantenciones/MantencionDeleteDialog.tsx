import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { Mantencion } from "../../../models/vehiculos/mantencion";

type Props = {
  open: boolean;
  mantencion?: Mantencion | null;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export default function MantencionDeleteDialog({ open, mantencion, loading, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Eliminar mantención</DialogTitle>
      <DialogContent>
        <Typography>{mantencion ? `Se eliminará la mantención #${mantencion.Id} del vehículo ${mantencion.IdVehiculo}. Esta acción no se puede deshacer.` : "Selecciona una mantención válida para eliminar."}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={() => void onConfirm()} color="error" variant="contained" disabled={loading || !mantencion}>
          {loading ? "Eliminando..." : "Eliminar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
