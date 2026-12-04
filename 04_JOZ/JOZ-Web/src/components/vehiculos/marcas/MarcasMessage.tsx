import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import { Marca } from "../../../models/vehiculos/marca";
import PageLoader from "../../feedback/PageLoader";
import MarcaTable from "./MarcaTable";

interface Props {
  marcas: Marca[];
  totalCount?: number;
  loading: boolean;
  error: string | null;
  success: string | null;
  onCloseSuccess: () => void;
  onEdit: (marca: Marca) => void;
  onDelete: (marca: Marca) => void;
}

export default function MarcasMessage({ marcas, totalCount, loading, error, success, onCloseSuccess, onEdit, onDelete }: Props) {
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
          <PageLoader label="Cargando marcas..." />
        </Paper>
      ) : (
        <MarcaTable marcas={marcas} totalCount={totalCount} onEdit={onEdit} onDelete={onDelete} />
      )}
    </>
  );
}
