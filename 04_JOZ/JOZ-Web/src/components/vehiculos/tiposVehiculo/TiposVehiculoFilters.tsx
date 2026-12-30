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
  onFilterChange?: (filters: { Tipo?: string; Descripcion?: string }) => void;
  tipoOptions?: string[];
  descripcionOptions?: string[];
}

export default function TiposVehiculoFilters({ loading, submitting, onReload, onCreate, onFilterChange, tipoOptions = [], descripcionOptions = [] }: Props) {
  const [tipo, setTipo] = React.useState("");
  const [descripcion, setDescripcion] = React.useState("");

  const clearFilters = () => {
    setTipo("");
    setDescripcion("");
    onFilterChange?.({});
  };
  const changeTipo = (value: string) => {
    setTipo(value);
    onFilterChange?.({ Tipo: value.trim() || undefined, Descripcion: descripcion.trim() || undefined });
  };
  const changeDescripcion = (value: string) => {
    setDescripcion(value);
    onFilterChange?.({ Tipo: tipo.trim() || undefined, Descripcion: value.trim() || undefined });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography variant="body2" color="text.secondary">Filtra los tipos de vehículo por tipo o descripción.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={onReload} disabled={loading || submitting}>Recargar</Button>
            <Button size="small" variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onCreate} disabled={submitting}>Agregar tipo de vehículo</Button>
          </Stack>
        </Stack>
        <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr auto" }, alignItems: "center" }}>
          <Autocomplete freeSolo options={tipoOptions} inputValue={tipo} onInputChange={(_, value) => changeTipo(value)} renderInput={(params) => <TextField {...params} fullWidth label="Tipo" size="small" />} />
          <Autocomplete freeSolo options={descripcionOptions} inputValue={descripcion} onInputChange={(_, value) => changeDescripcion(value)} renderInput={(params) => <TextField {...params} fullWidth label="Descripción" size="small" />} />
          <Box sx={{ textAlign: { xs: "left", md: "right" } }}>
            <Button size="small" variant="text" onClick={clearFilters} disabled={!tipo && !descripcion}>Limpiar</Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
