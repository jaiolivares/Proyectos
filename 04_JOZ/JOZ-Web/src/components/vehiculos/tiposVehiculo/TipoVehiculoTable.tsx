import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import { TipoVehiculo } from "../../../models/vehiculos/tipoVehiculo";

type Props = {
  tipos: TipoVehiculo[];
  totalCount?: number;
  onEdit: (tipo: TipoVehiculo) => void;
  onDelete: (tipo: TipoVehiculo) => void;
};

export default function TipoVehiculoTable({ tipos, totalCount, onEdit, onDelete }: Props) {
  type SortField = "Id" | "Tipo" | "Descripcion";
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDirection((direction) => direction === "asc" ? "desc" : "asc");
    else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedTipos = useMemo(() => {
    if (!sortField) return tipos;
    return [...tipos].sort((a, b) => {
      const comparison = sortField === "Id" ? a.Id - b.Id : a[sortField].localeCompare(b[sortField], "es", { sensitivity: "base" });
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [tipos, sortField, sortDirection]);

  return (
    <TableContainer component={Paper} elevation={0} variant="outlined" sx={{ width: "100%", overflowX: "auto" }}>
      <Table sx={{ minWidth: "max-content" }}>
        <TableHead>
          <TableRow>
            <TableCell><TableSortLabel active={sortField === "Id"} direction={sortField === "Id" ? sortDirection : "asc"} onClick={() => handleSort("Id")}>#</TableSortLabel></TableCell>
            <TableCell><TableSortLabel active={sortField === "Tipo"} direction={sortField === "Tipo" ? sortDirection : "asc"} onClick={() => handleSort("Tipo")}>Tipo</TableSortLabel></TableCell>
            <TableCell><TableSortLabel active={sortField === "Descripcion"} direction={sortField === "Descripcion" ? sortDirection : "asc"} onClick={() => handleSort("Descripcion")}>Descripción</TableSortLabel></TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tipos.length === 0 ? (
            <TableRow><TableCell colSpan={4}><Typography color="text.secondary">
              {typeof totalCount === "number" && totalCount > 0
                ? "No hay tipos de vehículo que coincidan con los filtros aplicados. Ajusta o limpia los filtros para ver más resultados."
                : "No hay tipos de vehículo cargados. Usa el botón Agregar tipo de vehículo para crear el primero."}
            </Typography></TableCell></TableRow>
          ) : sortedTipos.map((tipo) => (
            <TableRow key={tipo.Id} hover>
              <TableCell>{tipo.Id}</TableCell><TableCell>{tipo.Tipo}</TableCell><TableCell>{tipo.Descripcion}</TableCell>
              <TableCell align="right">
                <Tooltip title="Editar tipo de vehículo"><IconButton aria-label={`Editar ${tipo.Tipo}`} onClick={() => onEdit(tipo)} size="small"><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title="Eliminar tipo de vehículo"><IconButton aria-label={`Eliminar ${tipo.Tipo}`} onClick={() => onDelete(tipo)} size="small" color="error"><DeleteOutlineIcon fontSize="small" /></IconButton></Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
