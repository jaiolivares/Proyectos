import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface Props {
  displayName?: string;
}

export default function MantencionesPageHeader({ displayName }: Props) {
  return (
    <Box>
      <Typography variant="h4">Mantenciones</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Administra las mantenciones asociadas a tus vehículos y talleres. Sesión actual: {displayName}.
      </Typography>
    </Box>
  );
}
