import { AddCircleOutline as AddCircleOutlineIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import React from "react";

type Filters = { Id?: string; IdMarca?: string; IdModelo?: string };

interface Props {
  loading: boolean;
  submitting: boolean;
  onReload: () => void;
  onCreate: () => void;
  onFilterChange?: (filters: Filters) => void;
  idOptions?: string[];
  marcaOptions?: string[];
  modeloOptions?: string[];
}

export default function MarcaModeloVehiculoFilters({
  loading,
  submitting,
  onReload,
  onCreate,
  onFilterChange,
  idOptions = [],
  marcaOptions = [],
  modeloOptions = [],
}: Props) {
  const [id, setId] = React.useState("");
  const [marca, setMarca] = React.useState("");
  const [modelo, setModelo] = React.useState("");

  const clearFilters = () => {
    setId("");
    setMarca("");
    setModelo("");
    onFilterChange?.({});
  };

  const changeId = (value: string) => {
    setId(value);
    onFilterChange?.({ Id: value.trim() || undefined, IdMarca: marca.trim() || undefined, IdModelo: modelo.trim() || undefined });
  };

  const changeMarca = (value: string) => {
    setMarca(value);
    onFilterChange?.({ Id: id.trim() || undefined, IdMarca: value.trim() || undefined, IdModelo: modelo.trim() || undefined });
  };

  const changeModelo = (value: string) => {
    setModelo(value);
    onFilterChange?.({ Id: id.trim() || undefined, IdMarca: marca.trim() || undefined, IdModelo: value.trim() || undefined });
  };

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography color="text.secondary">Filtra las asociaciones por identificador, marca o modelo.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={onReload} disabled={loading || submitting}>
              Recargar
            </Button>
            <Button variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onCreate} disabled={submitting}>
              Agregar asociación
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr auto" },
            alignItems: "center",
          }}
        >
          <Autocomplete freeSolo options={idOptions} inputValue={id} onInputChange={(_, value) => changeId(value)} renderInput={(params) => <TextField {...params} fullWidth label="ID" size="small" />} />
          <Autocomplete freeSolo options={marcaOptions} inputValue={marca} onInputChange={(_, value) => changeMarca(value)} renderInput={(params) => <TextField {...params} fullWidth label="ID marca" size="small" />} />
          <Autocomplete freeSolo options={modeloOptions} inputValue={modelo} onInputChange={(_, value) => changeModelo(value)} renderInput={(params) => <TextField {...params} fullWidth label="ID modelo" size="small" />} />
          <Box sx={{ textAlign: { xs: "left", md: "right" } }}>
            <Button variant="text" onClick={clearFilters} disabled={!id && !marca && !modelo}>
              Limpiar
            </Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
