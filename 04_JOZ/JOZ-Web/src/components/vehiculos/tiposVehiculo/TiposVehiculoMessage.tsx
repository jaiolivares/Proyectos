import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import { TipoVehiculo } from "../../../models/vehiculos/tipoVehiculo";
import PageLoader from "../../feedback/PageLoader";
import TipoVehiculoTable from "./TipoVehiculoTable";

interface Props {
  tipos: TipoVehiculo[];
  totalCount?: number;
  loading: boolean;
  error: string | null;
  success: string | null;
  onCloseSuccess: () => void;
  onEdit: (tipo: TipoVehiculo) => void;
  onDelete: (tipo: TipoVehiculo) => void;
}

export default function TiposVehiculoMessage({ tipos, totalCount, loading, error, success, onCloseSuccess, onEdit, onDelete }: Props) {
  return (
    <>
      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success" onClose={onCloseSuccess}>{success}</Alert>}
      {loading ? <Paper variant="outlined" sx={{ p: 3 }}><PageLoader label="Cargando tipos de vehículo..." /></Paper>
        : <TipoVehiculoTable tipos={tipos} totalCount={totalCount} onEdit={onEdit} onDelete={onDelete} />}
    </>
  );
}
