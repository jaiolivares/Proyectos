import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import { MarcaModeloVehiculo } from "../../../models/vehiculos/marcaModeloVehiculo";
import PageLoader from "../../feedback/PageLoader";
import MarcaModeloVehiculoTable from "./MarcaModeloVehiculoTable";

interface Props {
  asociaciones: MarcaModeloVehiculo[];
  totalCount?: number;
  loading: boolean;
  error: string | null;
  success: string | null;
  onCloseSuccess: () => void;
  onEdit: (asociacion: MarcaModeloVehiculo) => void;
  onDelete: (asociacion: MarcaModeloVehiculo) => void;
}

export default function MarcaModeloVehiculoMessage({ asociaciones, totalCount, loading, error, success, onCloseSuccess, onEdit, onDelete }: Props) {
  return (
    <>
      {error && <Alert severity="error">{error}</Alert>}
      {success && (
        <Alert severity="success" onClose={onCloseSuccess}>
          {success}
        </Alert>
      )}

      {loading ? (
        <Paper variant="outlined" sx={{ p: 3 }}>
          <PageLoader label="Cargando asociaciones..." />
        </Paper>
      ) : (
        <MarcaModeloVehiculoTable asociaciones={asociaciones} totalCount={totalCount} onEdit={onEdit} onDelete={onDelete} />
      )}
    </>
  );
}
