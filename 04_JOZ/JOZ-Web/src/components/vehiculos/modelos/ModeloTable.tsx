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
import { Modelo } from "../../../models/vehiculos/modelo";

type Props = {
  modelos: Modelo[];
  totalCount?: number;
  onEdit: (modelo: Modelo) => void;
  onDelete: (modelo: Modelo) => void;
};

export default function ModeloTable({ modelos, totalCount, onEdit, onDelete }: Props) {
  type SortField = "Id" | "TipoVehiculo" | "Modelo" | "Descripcion";
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sorted = useMemo(() => {
    if (!sortField) return modelos;
    const copy = [...modelos];
    copy.sort((a, b) => {
      let va: any;
      let vb: any;
      switch (sortField) {
        case "Id":
          va = a.Id;
          vb = b.Id;
          break;
        case "TipoVehiculo":
          va = a.TipoVehiculo?.Tipo ?? "";
          vb = b.TipoVehiculo?.Tipo ?? "";
          break;
        case "Modelo":
          va = a.Modelo ?? "";
          vb = b.Modelo ?? "";
          break;
        case "Descripcion":
          va = a.Descripcion ?? "";
          vb = b.Descripcion ?? "";
          break;
        default:
          va = "";
          vb = "";
      }

      if (typeof va === "number" && typeof vb === "number") {
        return sortDirection === "asc" ? va - vb : vb - va;
      }

      const sa = String(va).toLowerCase();
      const sb = String(vb).toLowerCase();
      if (sa < sb) return sortDirection === "asc" ? -1 : 1;
      if (sa > sb) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return copy;
  }, [modelos, sortField, sortDirection]);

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
              <TableSortLabel active={sortField === "TipoVehiculo"} direction={sortField === "TipoVehiculo" ? sortDirection : "asc"} onClick={() => handleSort("TipoVehiculo")}>
                Tipo Vehículo
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "Modelo"} direction={sortField === "Modelo" ? sortDirection : "asc"} onClick={() => handleSort("Modelo")}>
                Modelo
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel active={sortField === "Descripcion"} direction={sortField === "Descripcion" ? sortDirection : "asc"} onClick={() => handleSort("Descripcion")}>
                Descripción
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>
                <Typography color="text.secondary">
                  {typeof totalCount === "number" && totalCount > 0
                    ? "No hay modelos que coincidan con los filtros aplicados. Ajusta o limpia los filtros para ver más resultados."
                    : "No hay modelos cargados. Usa el botón Agregar modelo para crear el primero."}
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            sorted.map((modelo) => (
              <TableRow key={modelo.Id} hover>
                <TableCell>{modelo.Id}</TableCell>
                <TableCell>{modelo.TipoVehiculo?.Tipo ?? ""}</TableCell>
                <TableCell>{modelo.Modelo}</TableCell>
                <TableCell>{modelo.Descripcion}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Editar modelo">
                    <IconButton onClick={() => onEdit(modelo)} size="small">
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar modelo">
                    <IconButton onClick={() => onDelete(modelo)} size="small" color="error">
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
