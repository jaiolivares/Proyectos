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

export type VehiculoFilterKey = "MarcaModelo" | "Ano" | "Motor" | "Chasis" | "Color" | "FechaCompra" | "MontoCompra" | "Vendido" | "FechaVenta" | "MontoVenta";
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
  fechaCompraOptions?: string[];
  montoCompraOptions?: string[];
  fechaVentaOptions?: string[];
  montoVentaOptions?: string[];
}

export default function VehiculosFilters({ loading, submitting, onReload, onCreate, onFilterChange, marcaModeloOptions = [], anoOptions = [], motorOptions = [], chasisOptions = [], colorOptions = [], fechaCompraOptions = [], montoCompraOptions = [], fechaVentaOptions = [], montoVentaOptions = [] }: Props) {
  const [marcaModelo, setMarcaModelo] = React.useState("");
  const [ano, setAno] = React.useState("");
  const [motor, setMotor] = React.useState("");
  const [chasis, setChasis] = React.useState("");
  const [color, setColor] = React.useState("");
  const [fechaCompra, setFechaCompra] = React.useState("");
  const [montoCompra, setMontoCompra] = React.useState("");
  const [vendido, setVendido] = React.useState("");
  const [fechaVenta, setFechaVenta] = React.useState("");
  const [montoVenta, setMontoVenta] = React.useState("");

  const clearFilters = () => {
    setMarcaModelo("");
    setAno("");
    setMotor("");
    setChasis("");
    setColor("");
    setFechaCompra("");
    setMontoCompra("");
    setVendido("");
    setFechaVenta("");
    setMontoVenta("");
    onFilterChange?.({});
  };

  const getFilters = (overrides: Partial<Record<VehiculoFilterKey, string>> = {}): VehiculoFilters => {
    const values = {
      MarcaModelo: marcaModelo,
      Ano: ano,
      Motor: motor,
      Chasis: chasis,
      Color: color,
      FechaCompra: fechaCompra,
      MontoCompra: montoCompra,
      Vendido: vendido,
      FechaVenta: fechaVenta,
      MontoVenta: montoVenta,
      ...overrides,
    };

    return Object.fromEntries(
      Object.entries(values)
        .map(([key, value]) => [key, value.trim() || undefined])
        .filter(([, value]) => value !== undefined),
    ) as VehiculoFilters;
  };

  const changeMarcaModelo = (value: string) => {
    setMarcaModelo(value);
    onFilterChange?.(getFilters({ MarcaModelo: value }));
  };

  const changeAno = (value: string) => {
    setAno(value);
    onFilterChange?.(getFilters({ Ano: value }));
  };

  const changeMotor = (value: string) => {
    setMotor(value);
    onFilterChange?.(getFilters({ Motor: value }));
  };

  const changeChasis = (value: string) => {
    setChasis(value);
    onFilterChange?.(getFilters({ Chasis: value }));
  };

  const changeColor = (value: string) => {
    setColor(value);
    onFilterChange?.(getFilters({ Color: value }));
  };

  const changeFechaCompra = (value: string) => {
    setFechaCompra(value);
    onFilterChange?.(getFilters({ FechaCompra: value }));
  };

  const changeMontoCompra = (value: string) => {
    setMontoCompra(value);
    onFilterChange?.(getFilters({ MontoCompra: value }));
  };

  const changeVendido = (value: string) => {
    setVendido(value);
    onFilterChange?.(getFilters({ Vendido: value }));
  };

  const changeFechaVenta = (value: string) => {
    setFechaVenta(value);
    onFilterChange?.(getFilters({ FechaVenta: value }));
  };

  const changeMontoVenta = (value: string) => {
    setMontoVenta(value);
    onFilterChange?.(getFilters({ MontoVenta: value }));
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography variant="body2" color="text.secondary">
              Filtra los vehículos por cualquiera de sus columnas.
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={onReload} disabled={loading || submitting}>
              Recargar
            </Button>
            <Button size="small" variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={onCreate} disabled={submitting}>
              Agregar vehículo
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gap: 1.5,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(5, 1fr)" },
            alignItems: "center",
          }}
        >
          <Autocomplete freeSolo options={marcaModeloOptions} inputValue={marcaModelo} onInputChange={(_, v) => changeMarcaModelo(v)} renderInput={(params) => <TextField {...params} fullWidth label="Marca-Modelo" size="small" />} />
          <Autocomplete freeSolo options={anoOptions} inputValue={ano} onInputChange={(_, v) => changeAno(v)} renderInput={(params) => <TextField {...params} fullWidth label="Año" size="small" />} />
          <Autocomplete freeSolo options={motorOptions} inputValue={motor} onInputChange={(_, v) => changeMotor(v)} renderInput={(params) => <TextField {...params} fullWidth label="Motor" size="small" />} />
          <Autocomplete freeSolo options={chasisOptions} inputValue={chasis} onInputChange={(_, v) => changeChasis(v)} renderInput={(params) => <TextField {...params} fullWidth label="Chasis" size="small" />} />
          <Autocomplete freeSolo options={colorOptions} inputValue={color} onInputChange={(_, v) => changeColor(v)} renderInput={(params) => <TextField {...params} fullWidth label="Color" size="small" />} />
          <Autocomplete freeSolo options={fechaCompraOptions} inputValue={fechaCompra} onInputChange={(_, v) => changeFechaCompra(v)} renderInput={(params) => <TextField {...params} fullWidth label="Fecha compra" size="small" />} />
          <Autocomplete freeSolo options={montoCompraOptions} inputValue={montoCompra} onInputChange={(_, v) => changeMontoCompra(v)} renderInput={(params) => <TextField {...params} fullWidth label="Monto compra" size="small" />} />
          <TextField select fullWidth label="Vendido" size="small" value={vendido} onChange={(e) => changeVendido(e.target.value)}>
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="Sí">Sí</MenuItem>
            <MenuItem value="No">No</MenuItem>
          </TextField>
          <Autocomplete freeSolo options={fechaVentaOptions} inputValue={fechaVenta} onInputChange={(_, v) => changeFechaVenta(v)} renderInput={(params) => <TextField {...params} fullWidth label="Fecha venta" size="small" />} />
          <Autocomplete freeSolo options={montoVentaOptions} inputValue={montoVenta} onInputChange={(_, v) => changeMontoVenta(v)} renderInput={(params) => <TextField {...params} fullWidth label="Monto venta" size="small" />} />
          <Box sx={{ textAlign: { xs: "left", md: "right" }, gridColumn: { lg: 5 } }}>
            <Button
              size="small"
              variant="text"
              onClick={clearFilters}
              disabled={!marcaModelo.trim() && !ano.trim() && !motor.trim() && !chasis.trim() && !color.trim() && !fechaCompra.trim() && !montoCompra.trim() && !vendido.trim() && !fechaVenta.trim() && !montoVenta.trim()}
            >
              Limpiar
            </Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
