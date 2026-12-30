import { AddCircleOutline as AddCircleOutlineIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import React from "react";

interface Props {
  loading: boolean;
  submitting: boolean;
  onReload: () => void;
  onCreate: () => void;
  onFilterChange?: (filters: { Marca?: string; Modelo?: string }) => void;
  marcaOptions?: string[];
  modeloOptions?: string[];
}

export default function MarcaModeloVehiculoFilters({ loading, submitting, onReload, onCreate, onFilterChange, marcaOptions = [], modeloOptions = [] }: Props) {
  const [marca, setMarca] = React.useState("");
  const [modelo, setModelo] = React.useState("");

  const clearFilters = () => {
    setMarca("");
    setModelo("");
    onFilterChange?.({});
  };

  const changeMarca = (value: string) => {
    setMarca(value);
    onFilterChange?.({ Marca: value.trim() || undefined, Modelo: modelo.trim() || undefined });
  };

  const changeModelo = (value: string) => {
    setModelo(value);
    onFilterChange?.({ Marca: marca.trim() || undefined, Modelo: value.trim() || undefined });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography variant="body2" color="text.secondary">Filtra las asociaciones por marca o modelo.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={onReload} disabled={loading || submitting}>
              Recargar
            </Button>
            <Button size="small" variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onCreate} disabled={submitting}>
              Agregar asociación
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gap: 1.5,
            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 1fr auto",
            },
            alignItems: "center",
          }}
        >
          <Autocomplete freeSolo options={marcaOptions} inputValue={marca} onInputChange={(_, value) => changeMarca(value)} renderInput={(params) => <TextField {...params} fullWidth label="Marca" size="small" />} />
          <Autocomplete freeSolo options={modeloOptions} inputValue={modelo} onInputChange={(_, value) => changeModelo(value)} renderInput={(params) => <TextField {...params} fullWidth label="Modelo" size="small" />} />
          <Box sx={{ textAlign: { xs: "left", md: "right" } }}>
            <Button size="small" variant="text" onClick={clearFilters} disabled={!marca && !modelo}>
              Limpiar
            </Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
