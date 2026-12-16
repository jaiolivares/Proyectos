import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface Props {
  displayName?: string;
}

export default function TiposVehiculoPageHeader({ displayName }: Props) {
  return (
    <Box>
      <Typography variant="h4">Tipos de vehículo</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Administra el catálogo de tipos de vehículo conectado a tu API. Sesión actual: {displayName}.
      </Typography>
    </Box>
  );
}
