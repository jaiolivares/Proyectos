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
  onFilterChange?: (filters: { Modelo?: string; Descripcion?: string }) => void;
  modeloOptions?: string[];
  descripcionOptions?: string[];
}

export default function ModelosFilters({ loading, submitting, onReload, onCreate, onFilterChange, modeloOptions = [], descripcionOptions = [] }: Props) {
  const [modelo, setModelo] = React.useState("");
  const [descripcion, setDescripcion] = React.useState("");

  const clearFilters = () => {
    setModelo("");
    setDescripcion("");
    onFilterChange?.({});
  };

  const changeModelo = (value: string) => {
    setModelo(value);
    onFilterChange?.({ Modelo: value.trim() || undefined, Descripcion: descripcion.trim() || undefined });
  };

  const changeDescripcion = (value: string) => {
    setDescripcion(value);
    onFilterChange?.({ Modelo: modelo.trim() || undefined, Descripcion: value.trim() || undefined });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography variant="body2" color="text.secondary">Filtra los modelos por nombre o descripción.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={onReload} disabled={loading || submitting}>
              Recargar
            </Button>
            <Button size="small" variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onCreate} disabled={submitting}>
              Agregar modelo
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
          <Autocomplete freeSolo options={modeloOptions} inputValue={modelo} onInputChange={(_, v) => changeModelo(v)} renderInput={(params) => <TextField {...params} fullWidth label="Modelo" size="small" />} />
          <Autocomplete freeSolo options={descripcionOptions} inputValue={descripcion} onInputChange={(_, v) => changeDescripcion(v)} renderInput={(params) => <TextField {...params} fullWidth label="Descripción" size="small" />} />
          <Box sx={{ textAlign: { xs: "left", md: "right" } }}>
            <Button size="small" variant="text" onClick={clearFilters} disabled={!modelo && !descripcion}>
              Limpiar
            </Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
