import { AddCircleOutline as AddCircleOutlineIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import React from "react";

export type VehiculoFilterKey = "Id" | "MarcaModelo" | "Ano" | "Motor" | "Chasis" | "Color" | "FechaCompra" | "MontoCompra" | "Vendido";
export type VehiculoFilters = Partial<Record<VehiculoFilterKey, string>>;

interface Props {
  loading: boolean;
  submitting: boolean;
  onReload: () => void;
  onCreate: () => void;
  onFilterChange?: (filters: VehiculoFilters) => void;
  marcaModeloOptions?: string[];
  anoOptions?: string[];
  motorOptions?: string[];
  chasisOptions?: string[];
  colorOptions?: string[];
}

function normalizeFilters(values: VehiculoFilters): VehiculoFilters {
  return Object.fromEntries(
    Object.entries(values)
      .map(([key, value]) => [key, value?.trim() || undefined])
      .filter(([, value]) => value !== undefined),
  ) as VehiculoFilters;
}

export default function VehiculosFilters({
  loading,
  submitting,
  onReload,
  onCreate,
  onFilterChange,
  marcaModeloOptions = [],
  anoOptions = [],
  motorOptions = [],
  chasisOptions = [],
  colorOptions = [],
}: Props) {
  const [values, setValues] = React.useState<VehiculoFilters>({});
  const hasActiveFilters = Object.values(values).some((value) => value?.trim());

  const changeField = (key: VehiculoFilterKey, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    onFilterChange?.(normalizeFilters(next));
  };

  const clearFilters = () => {
    setValues({});
    onFilterChange?.({});
  };

  const renderAutocomplete = (key: VehiculoFilterKey, label: string, options: string[]) => (
    <Autocomplete freeSolo options={options} inputValue={values[key] ?? ""} onInputChange={(_, v) => changeField(key, v)} renderInput={(params) => <TextField {...params} fullWidth label={label} size="small" />} />
  );

  const renderTextField = (key: VehiculoFilterKey, label: string) => <TextField fullWidth label={label} size="small" value={values[key] ?? ""} onChange={(e) => changeField(key, e.target.value)} />;

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography color="text.secondary">Filtra los vehículos por cualquiera de sus columnas.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="text" onClick={clearFilters} disabled={!hasActiveFilters}>
              Limpiar
            </Button>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={onReload} disabled={loading || submitting}>
              Recargar
            </Button>
            <Button variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onCreate} disabled={submitting}>
              Agregar vehículo
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(5, 1fr)" },
            alignItems: "center",
          }}
        >
          {renderTextField("Id", "#")}
          {renderAutocomplete("MarcaModelo", "Marca-Modelo", marcaModeloOptions)}
          {renderAutocomplete("Ano", "Año", anoOptions)}
          {renderAutocomplete("Motor", "Motor", motorOptions)}
          {renderAutocomplete("Chasis", "Chasis", chasisOptions)}
          {renderAutocomplete("Color", "Color", colorOptions)}
          {renderTextField("FechaCompra", "Fecha compra")}
          {renderTextField("MontoCompra", "Monto compra")}
          <TextField select fullWidth label="Vendido" size="small" value={values.Vendido ?? ""} onChange={(e) => changeField("Vendido", e.target.value)}>
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="Sí">Sí</MenuItem>
            <MenuItem value="No">No</MenuItem>
          </TextField>
        </Box>
      </Stack>
    </Paper>
  );
}
