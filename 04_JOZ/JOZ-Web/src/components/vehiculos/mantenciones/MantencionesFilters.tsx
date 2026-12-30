import { AddCircleOutline as AddCircleOutlineIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import React from "react";

export type MantencionesFiltersValue = {
  Servicio?: string;
  IdVehiculo?: string;
  IdTaller?: string;
  Fecha?: string;
  MontoTotal?: string;
  Kilometraje?: string;
};

interface Props {
  loading: boolean;
  submitting: boolean;
  onReload: () => void;
  onCreate: () => void;
  onFilterChange?: (filters: MantencionesFiltersValue) => void;
  servicioOptions?: string[];
  vehiculoOptions?: string[];
  tallerOptions?: string[];
  fechaOptions?: string[];
  montoOptions?: string[];
  kilometrajeOptions?: string[];
}

export default function MantencionesFilters({ loading, submitting, onReload, onCreate, onFilterChange, servicioOptions = [], vehiculoOptions = [], tallerOptions = [], fechaOptions = [], montoOptions = [], kilometrajeOptions = [] }: Props) {
  const [servicio, setServicio] = React.useState("");
  const [vehiculo, setVehiculo] = React.useState("");
  const [taller, setTaller] = React.useState("");
  const [fecha, setFecha] = React.useState("");
  const [monto, setMonto] = React.useState("");
  const [kilometraje, setKilometraje] = React.useState("");

  const notifyChange = (updated: MantencionesFiltersValue) => {
    onFilterChange?.({
      Servicio: servicio.trim(),
      IdVehiculo: vehiculo.trim(),
      IdTaller: taller.trim(),
      Fecha: fecha.trim(),
      MontoTotal: monto.trim(),
      Kilometraje: kilometraje.trim(),
      ...updated,
    });
  };

  const clearFilters = () => {
    setServicio("");
    setVehiculo("");
    setTaller("");
    setFecha("");
    setMonto("");
    setKilometraje("");
    onFilterChange?.({});
  };

  const changeServicio = (value: string) => {
    setServicio(value);
    notifyChange({ Servicio: value.trim() });
  };

  const changeVehiculo = (value: string) => {
    setVehiculo(value);
    notifyChange({ IdVehiculo: value.trim() });
  };

  const changeTaller = (value: string) => {
    setTaller(value);
    notifyChange({ IdTaller: value.trim() });
  };

  const changeFecha = (value: string) => {
    setFecha(value);
    notifyChange({ Fecha: value.trim() });
  };

  const changeMonto = (value: string) => {
    setMonto(value);
    notifyChange({ MontoTotal: value.trim() });
  };

  const changeKilometraje = (value: string) => {
    setKilometraje(value);
    notifyChange({ Kilometraje: value.trim() });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography variant="body2" color="text.secondary">
              Filtra las mantenciones por sus datos, vehículo o taller.
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={onReload} disabled={loading || submitting}>
              Recargar
            </Button>
            <Button size="small" variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onCreate} disabled={submitting}>
              Agregar mantención
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gap: 1.5,
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(3, minmax(0, 1fr))",
            },
            alignItems: "center",
          }}
        >
          <Autocomplete freeSolo options={vehiculoOptions} inputValue={vehiculo} onInputChange={(_, value) => changeVehiculo(value)} renderInput={(params) => <TextField {...params} fullWidth label="Vehículo" size="small" />} />
          <Autocomplete freeSolo options={tallerOptions} inputValue={taller} onInputChange={(_, value) => changeTaller(value)} renderInput={(params) => <TextField {...params} fullWidth label="Taller" size="small" />} />
          <Autocomplete freeSolo options={fechaOptions} inputValue={fecha} onInputChange={(_, value) => changeFecha(value)} renderInput={(params) => <TextField {...params} fullWidth label="Fecha" size="small" />} />
          <Autocomplete freeSolo options={servicioOptions} inputValue={servicio} onInputChange={(_, value) => changeServicio(value)} renderInput={(params) => <TextField {...params} fullWidth label="Servicio" size="small" />} />
          <Autocomplete freeSolo options={montoOptions} inputValue={monto} onInputChange={(_, value) => changeMonto(value)} renderInput={(params) => <TextField {...params} fullWidth label="Monto total" size="small" />} />
          <Autocomplete freeSolo options={kilometrajeOptions} inputValue={kilometraje} onInputChange={(_, value) => changeKilometraje(value)} renderInput={(params) => <TextField {...params} fullWidth label="Kilometraje" size="small" />} />
          <Box sx={{ textAlign: { xs: "left", md: "right" }, gridColumn: { lg: 3 } }}>
            <Button size="small" variant="text" onClick={clearFilters} disabled={!servicio && !vehiculo && !taller && !fecha && !monto && !kilometraje}>
              Limpiar
            </Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
