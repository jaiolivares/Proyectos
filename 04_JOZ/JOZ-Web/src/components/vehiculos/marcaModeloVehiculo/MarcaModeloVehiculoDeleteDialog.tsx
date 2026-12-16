import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { MarcaModeloVehiculo } from "../../../models/vehiculos/marcaModeloVehiculo";

type Props = {
  open: boolean;
  asociacion?: MarcaModeloVehiculo | null;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export default function MarcaModeloVehiculoDeleteDialog({ open, asociacion, loading, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Eliminar asociación</DialogTitle>
      <DialogContent>
        <Typography>
          {asociacion
            ? `Se eliminará la asociación #${asociacion.Id} entre marca ${asociacion.IdMarca} y modelo ${asociacion.IdModelo}. Esta acción no se puede deshacer.`
            : "Selecciona una asociación válida para eliminar."}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={() => void onConfirm()} color="error" variant="contained" disabled={loading || !asociacion}>
          {loading ? "Eliminando..." : "Eliminar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
