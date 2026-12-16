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
import { MarcaModeloVehiculo } from "../../../models/vehiculos/marcaModeloVehiculo";

type Props = {
  asociaciones: MarcaModeloVehiculo[];
  totalCount?: number;
  onEdit: (asociacion: MarcaModeloVehiculo) => void;
  onDelete: (asociacion: MarcaModeloVehiculo) => void;
};

type SortField = "Id" | "Marca" | "Modelo";

export default function MarcaModeloVehiculoTable({ asociaciones, totalCount, onEdit, onDelete }: Props) {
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

  const sortedAsociaciones = useMemo(() => {
    if (!sortField) return asociaciones;

    return [...asociaciones].sort((left, right) => {
      const leftValue = sortField === "Id" ? String(left.Id) : left[sortField]?.Descripcion ?? "";
      const rightValue = sortField === "Id" ? String(right.Id) : right[sortField]?.Descripcion ?? "";
      const difference = leftValue.localeCompare(rightValue, "es", { numeric: true, sensitivity: "base" });
      return sortDirection === "asc" ? difference : -difference;
    });
  }, [asociaciones, sortField, sortDirection]);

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
              <TableSortLabel active={sortField === "Marca"} direction={sortField === "Marca" ? sortDirection : "asc"} onClick={() => handleSort("Marca")}>
                Marca
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "Modelo"} direction={sortField === "Modelo" ? sortDirection : "asc"} onClick={() => handleSort("Modelo")}>
                Modelo
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {asociaciones.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4}>
                <Typography color="text.secondary">
                  {typeof totalCount === "number" && totalCount > 0
                    ? "No hay asociaciones que coincidan con los filtros aplicados. Ajusta o limpia los filtros para ver más resultados."
                    : "No hay asociaciones cargadas. Usa el botón Agregar asociación para crear la primera."}
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            sortedAsociaciones.map((asociacion) => (
              <TableRow key={asociacion.Id} hover>
                <TableCell>{asociacion.Id}</TableCell>
                <TableCell>
                  <Typography color="text.primary">{asociacion.Marca?.Descripcion || asociacion.Marca?.Marca || `Marca #${asociacion.IdMarca}`}</Typography>
                  <Typography color="text.secondary">
                    {asociacion.Marca?.Marca ? `${asociacion.Marca.Marca} · #${asociacion.IdMarca}` : `#${asociacion.IdMarca}`}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography color="text.primary">{asociacion.Modelo?.Descripcion || asociacion.Modelo?.Modelo || `Modelo #${asociacion.IdModelo}`}</Typography>
                  <Typography color="text.secondary">
                    {asociacion.Modelo?.Modelo ? `${asociacion.Modelo.Modelo} · #${asociacion.IdModelo}` : `#${asociacion.IdModelo}`}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Editar asociación">
                    <IconButton onClick={() => onEdit(asociacion)} size="small">
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar asociación">
                    <IconButton onClick={() => onDelete(asociacion)} size="small" color="error">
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
