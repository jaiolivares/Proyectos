import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface Props {
  displayName?: string;
}

export default function MarcaModeloVehiculoPageHeader({ displayName }: Props) {
  return (
    <Box>
      <Typography variant="h4">Asociar Marca-Modelo</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Administra las asociaciones entre marcas y modelos disponibles en tu API. Sesión actual: {displayName}.
      </Typography>
    </Box>
  );
}
