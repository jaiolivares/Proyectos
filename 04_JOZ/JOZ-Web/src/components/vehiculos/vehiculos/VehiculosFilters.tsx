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

export default function VehiculosFilters({ loading, submitting, onReload, onCreate, onFilterChange, marcaModeloOptions = [], anoOptions = [], motorOptions = [], chasisOptions = [], colorOptions = [] }: Props) {
  const [id, setId] = React.useState("");
  const [marcaModelo, setMarcaModelo] = React.useState("");
  const [ano, setAno] = React.useState("");
  const [motor, setMotor] = React.useState("");
  const [chasis, setChasis] = React.useState("");
  const [color, setColor] = React.useState("");
  const [fechaCompra, setFechaCompra] = React.useState("");
  const [montoCompra, setMontoCompra] = React.useState("");
  const [vendido, setVendido] = React.useState("");

  const clearFilters = () => {
    setId("");
    setMarcaModelo("");
    setAno("");
    setMotor("");
    setChasis("");
    setColor("");
    setFechaCompra("");
    setMontoCompra("");
    setVendido("");
    onFilterChange?.({});
  };

  const changeId = (value: string) => {
    setId(value);
    onFilterChange?.({ Id: value.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: ano.trim() || undefined, Motor: motor.trim() || undefined, Chasis: chasis.trim() || undefined, Color: color.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeMarcaModelo = (value: string) => {
    setMarcaModelo(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: value.trim() || undefined, Ano: ano.trim() || undefined, Motor: motor.trim() || undefined, Chasis: chasis.trim() || undefined, Color: color.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeAno = (value: string) => {
    setAno(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: value.trim() || undefined, Motor: motor.trim() || undefined, Chasis: chasis.trim() || undefined, Color: color.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeMotor = (value: string) => {
    setMotor(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: ano.trim() || undefined, Motor: value.trim() || undefined, Chasis: chasis.trim() || undefined, Color: color.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeChasis = (value: string) => {
    setChasis(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: ano.trim() || undefined, Motor: motor.trim() || undefined, Chasis: value.trim() || undefined, Color: color.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeColor = (value: string) => {
    setColor(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: ano.trim() || undefined, Motor: motor.trim() || undefined, Chasis: chasis.trim() || undefined, Color: value.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeFechaCompra = (value: string) => {
    setFechaCompra(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: ano.trim() || undefined, Motor: motor.trim() || undefined, Chasis: chasis.trim() || undefined, Color: color.trim() || undefined, FechaCompra: value.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeMontoCompra = (value: string) => {
    setMontoCompra(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: ano.trim() || undefined, Motor: motor.trim() || undefined, Chasis: chasis.trim() || undefined, Color: color.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: value.trim() || undefined, Vendido: vendido.trim() || undefined });
  };

  const changeVendido = (value: string) => {
    setVendido(value);
    onFilterChange?.({ Id: id.trim() || undefined, MarcaModelo: marcaModelo.trim() || undefined, Ano: ano.trim() || undefined, Motor: motor.trim() || undefined, Chasis: chasis.trim() || undefined, Color: color.trim() || undefined, FechaCompra: fechaCompra.trim() || undefined, MontoCompra: montoCompra.trim() || undefined, Vendido: value.trim() || undefined });
  };

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Filtros</Typography>
            <Typography color="text.secondary">Filtra los vehículos por cualquiera de sus columnas.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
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
          <TextField fullWidth label="#" size="small" value={id} onChange={(e) => changeId(e.target.value)} />
          <Autocomplete freeSolo options={marcaModeloOptions} inputValue={marcaModelo} onInputChange={(_, v) => changeMarcaModelo(v)} renderInput={(params) => <TextField {...params} fullWidth label="Marca-Modelo" size="small" />} />
          <Autocomplete freeSolo options={anoOptions} inputValue={ano} onInputChange={(_, v) => changeAno(v)} renderInput={(params) => <TextField {...params} fullWidth label="Año" size="small" />} />
          <Autocomplete freeSolo options={motorOptions} inputValue={motor} onInputChange={(_, v) => changeMotor(v)} renderInput={(params) => <TextField {...params} fullWidth label="Motor" size="small" />} />
          <Autocomplete freeSolo options={chasisOptions} inputValue={chasis} onInputChange={(_, v) => changeChasis(v)} renderInput={(params) => <TextField {...params} fullWidth label="Chasis" size="small" />} />
          <Autocomplete freeSolo options={colorOptions} inputValue={color} onInputChange={(_, v) => changeColor(v)} renderInput={(params) => <TextField {...params} fullWidth label="Color" size="small" />} />
          <TextField fullWidth label="Fecha compra" size="small" value={fechaCompra} onChange={(e) => changeFechaCompra(e.target.value)} />
          <TextField fullWidth label="Monto compra" size="small" value={montoCompra} onChange={(e) => changeMontoCompra(e.target.value)} />
          <TextField select fullWidth label="Vendido" size="small" value={vendido} onChange={(e) => changeVendido(e.target.value)}>
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="Sí">Sí</MenuItem>
            <MenuItem value="No">No</MenuItem>
          </TextField>
          <Box sx={{ textAlign: { xs: "left", md: "right" } }}>
            <Button variant="text" onClick={clearFilters} disabled={!id.trim() && !marcaModelo.trim() && !ano.trim() && !motor.trim() && !chasis.trim() && !color.trim() && !fechaCompra.trim() && !montoCompra.trim() && !vendido.trim()}>
              Limpiar
            </Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}
