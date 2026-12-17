import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import { Mantencion } from "../../../models/vehiculos/mantencion";
import PageLoader from "../../feedback/PageLoader";
import MantencionTable from "./MantencionTable";

interface Props {
  mantenciones: Mantencion[];
  totalCount?: number;
  loading: boolean;
  error: string | null;
  success: string | null;
  onCloseSuccess: () => void;
  onEdit: (mantencion: Mantencion) => void;
  onDelete: (mantencion: Mantencion) => void;
  onViewDetails: (mantencion: Mantencion) => void;
}

export default function MantencionesMessage({ mantenciones, totalCount, loading, error, success, onCloseSuccess, onEdit, onDelete, onViewDetails }: Props) {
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
          <PageLoader label="Cargando mantenciones..." />
        </Paper>
      ) : (
        <MantencionTable mantenciones={mantenciones} totalCount={totalCount} onEdit={onEdit} onDelete={onDelete} onViewDetails={onViewDetails} />
      )}
    </>
  );
}
