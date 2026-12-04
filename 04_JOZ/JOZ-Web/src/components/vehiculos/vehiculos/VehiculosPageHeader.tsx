import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface Props {
  displayName?: string;
}

export default function VehiculosPageHeader({ displayName }: Props) {
  return (
    <Box>
      <Typography variant="h4">Vehículos</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Administra los vehículos registrados en tu API. Sesión actual: {displayName}.
      </Typography>
    </Box>
  );
}
