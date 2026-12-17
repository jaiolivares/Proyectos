import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ListAltIcon from "@mui/icons-material/ListAlt";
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
import { Mantencion } from "../../../models/vehiculos/mantencion";
import { formatCurrency, formatDateLabel } from "../shared/formatters";

type Props = {
  mantenciones: Mantencion[];
  totalCount?: number;
  onEdit: (mantencion: Mantencion) => void;
  onDelete: (mantencion: Mantencion) => void;
  onViewDetails: (mantencion: Mantencion) => void;
};

type SortField = "Id" | "IdVehiculo" | "Fecha" | "IdTaller" | "Servicio" | "MontoTotal";

export default function MantencionTable({ mantenciones, totalCount, onEdit, onDelete, onViewDetails }: Props) {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedMantenciones = useMemo(() => {
    if (!sortField) {
      return mantenciones;
    }

    return [...mantenciones].sort((left, right) => {
      const leftValue = sortField === "IdVehiculo" ? `${left.Vehiculo?.Marca ?? ""} ${left.Vehiculo?.Modelo ?? ""} ${left.IdVehiculo}` : sortField === "IdTaller" ? `${left.Taller?.Nombre ?? ""} ${left.IdTaller}` : left[sortField];
      const rightValue = sortField === "IdVehiculo" ? `${right.Vehiculo?.Marca ?? ""} ${right.Vehiculo?.Modelo ?? ""} ${right.IdVehiculo}` : sortField === "IdTaller" ? `${right.Taller?.Nombre ?? ""} ${right.IdTaller}` : right[sortField];
      let comparison: number;

      if (typeof leftValue === "number" && typeof rightValue === "number") {
        comparison = leftValue - rightValue;
      } else if (sortField === "Fecha") {
        comparison = new Date(String(leftValue)).getTime() - new Date(String(rightValue)).getTime();
      } else {
        comparison = String(leftValue ?? "").localeCompare(String(rightValue ?? ""), "es", { sensitivity: "base" });
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [mantenciones, sortField, sortDirection]);

  return (
    <TableContainer component={Paper} elevation={0} variant="outlined" sx={{ width: "100%", overflowX: "auto" }}>
      <Table sx={{ minWidth: "max-content" }}>
        <TableHead>
          <TableRow>
            <TableCell>
              <TableSortLabel active={sortField === "Id"} direction={sortField === "Id" ? sortDirection : "asc"} onClick={() => handleSort("Id")}>
                #
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "IdVehiculo"} direction={sortField === "IdVehiculo" ? sortDirection : "asc"} onClick={() => handleSort("IdVehiculo")}>
                Vehículo
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "Fecha"} direction={sortField === "Fecha" ? sortDirection : "asc"} onClick={() => handleSort("Fecha")}>
                Fecha
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "IdTaller"} direction={sortField === "IdTaller" ? sortDirection : "asc"} onClick={() => handleSort("IdTaller")}>
                Taller
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "Servicio"} direction={sortField === "Servicio" ? sortDirection : "asc"} onClick={() => handleSort("Servicio")}>
                Servicio
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "MontoTotal"} direction={sortField === "MontoTotal" ? sortDirection : "asc"} onClick={() => handleSort("MontoTotal")}>
                Monto total
              </TableSortLabel>
            </TableCell>
            <TableCell>Kilometraje</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {mantenciones.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9}>
                <Typography color="text.secondary">
                  {typeof totalCount === "number" && totalCount > 0
                    ? "No hay mantenciones que coincidan con los filtros aplicados. Ajusta o limpia los filtros para ver más resultados."
                    : "No hay mantenciones cargadas. Usa el botón Agregar mantención para crear la primera."}
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            sortedMantenciones.map((mantencion) => (
              <TableRow key={mantencion.Id} hover>
                <TableCell>{mantencion.Id}</TableCell>
                <TableCell>
                  <Typography color="text.primary">{[mantencion.Vehiculo?.Marca, mantencion.Vehiculo?.Modelo].filter(Boolean).join(" ") || "Vehículo sin descripción"}</Typography>
                  <Typography color="text.secondary">#{mantencion.IdVehiculo}</Typography>
                </TableCell>
                <TableCell>{formatDateLabel(mantencion.Fecha)}</TableCell>
                <TableCell>
                  <Typography color="text.primary">{mantencion.Taller?.Nombre || "Taller sin descripción"}</Typography>
                  <Typography color="text.secondary">#{mantencion.IdTaller}</Typography>
                </TableCell>
                <TableCell>{mantencion.Servicio}</TableCell>
                <TableCell>{formatCurrency(mantencion.MontoTotal)}</TableCell>
                <TableCell>{mantencion.Kilometraje ?? "-"}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Ver detalles">
                    <IconButton aria-label="Ver detalles" onClick={() => onViewDetails(mantencion)} size="small">
                      <ListAltIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Editar mantención">
                    <IconButton onClick={() => onEdit(mantencion)} size="small">
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar mantención">
                    <IconButton onClick={() => onDelete(mantencion)} size="small" color="error">
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
