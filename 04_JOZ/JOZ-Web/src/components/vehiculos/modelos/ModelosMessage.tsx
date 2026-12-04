import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import { Modelo } from "../../../models/vehiculos/modelo";
import PageLoader from "../../feedback/PageLoader";
import ModeloTable from "./ModeloTable";

interface Props {
  modelos: Modelo[];
  totalCount?: number;
  loading: boolean;
  error: string | null;
  success: string | null;
  onCloseSuccess: () => void;
  onEdit: (modelo: Modelo) => void;
  onDelete: (modelo: Modelo) => void;
}

export default function ModelosMessage({ modelos, totalCount, loading, error, success, onCloseSuccess, onEdit, onDelete }: Props) {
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
          <PageLoader label="Cargando modelos..." />
        </Paper>
      ) : (
        <ModeloTable modelos={modelos} totalCount={totalCount} onEdit={onEdit} onDelete={onDelete} />
      )}
    </>
  );
}
