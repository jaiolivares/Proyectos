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
import { Marca } from "../../../models/vehiculos/marca";

type Props = {
  marcas: Marca[];
  totalCount?: number;
  onEdit: (marca: Marca) => void;
  onDelete: (marca: Marca) => void;
};

export default function MarcaTable({ marcas, totalCount, onEdit, onDelete }: Props) {
  type SortField = "Id" | "Marca" | "Descripcion";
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

  const sortedMarcas = useMemo(() => {
    if (!sortField) return marcas;
    const copy = [...marcas];
    copy.sort((a, b) => {
      let va: any;
      let vb: any;
      switch (sortField) {
        case "Id":
          va = a.Id;
          vb = b.Id;
          break;
        case "Marca":
          va = a.Marca ?? "";
          vb = b.Marca ?? "";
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
  }, [marcas, sortField, sortDirection]);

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
              <TableSortLabel active={sortField === "Descripcion"} direction={sortField === "Descripcion" ? sortDirection : "asc"} onClick={() => handleSort("Descripcion")}>
                Descripción
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {marcas.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4}>
                <Typography color="text.secondary">
                  {typeof totalCount === "number" && totalCount > 0
                    ? "No hay marcas que coincidan con los filtros aplicados. Ajusta o limpia los filtros para ver más resultados."
                    : "No hay marcas cargadas. Usa el botón Agregar marca para crear la primera."}
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            sortedMarcas.map((marca) => (
              <TableRow key={marca.Id} hover>
                <TableCell>{marca.Id}</TableCell>
                <TableCell>{marca.Marca}</TableCell>
                <TableCell>{marca.Descripcion}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Editar marca">
                    <IconButton onClick={() => onEdit(marca)} size="small">
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar marca">
                    <IconButton onClick={() => onDelete(marca)} size="small" color="error">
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
