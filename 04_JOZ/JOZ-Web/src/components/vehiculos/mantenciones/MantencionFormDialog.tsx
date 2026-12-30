import AttachFileIcon from "@mui/icons-material/AttachFile";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mantencion, MantencionPayload } from "../../../models/vehiculos/mantencion";
import { Taller } from "../../../models/vehiculos/taller";
import { Vehiculo } from "../../../models/vehiculos/vehiculo";
import { TallerService } from "../../../services/vehiculos/taller.service";
import { MantencionService } from "../../../services/vehiculos/mantencion.service";
import { VehiculoService } from "../../../services/vehiculos/vehiculo.service";
import { formatIntegerInput, parseIntegerInput, toDateInputValue } from "../shared/formatters";

type FormValues = {
  IdVehiculo: string;
  Fecha: string;
  IdTaller: string;
  Servicio: string;
  MontoTotal: string;
  Kilometraje: string;
};

type Props = {
  open: boolean;
  mode: "create" | "edit";
  mantencion?: Mantencion | null;
  userId?: number;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: MantencionPayload) => Promise<void>;
};

const emptyForm: FormValues = {
  IdVehiculo: "",
  Fecha: "",
  IdTaller: "",
  Servicio: "",
  MontoTotal: "",
  Kilometraje: "",
};

type BoletaExistente = {
  fileName: string;
  originalName: string;
};

function obtenerBoletasExistentes(value?: string | null): BoletaExistente[] {
  if (!value) {
    return [];
  }

  let paths: string[];
  try {
    const parsed = JSON.parse(value);
    paths = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [value];
  } catch {
    paths = [value];
  }

  return paths.map((filePath) => {
    const fileName = filePath.split(/[\\/]/).pop() || filePath;
    const originalName = fileName.replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}__/i, "");
    return { fileName, originalName: originalName || fileName };
  });
}

type ArchivoPreview = {
  name: string;
  url: string;
  isPdf: boolean;
  index: number;
};

type ArchivoCache = {
  url: string;
  isPdf: boolean;
};

function mapMantencionToFormValues(mantencion?: Mantencion | null): FormValues {
  if (!mantencion) {
    return emptyForm;
  }

  return {
    IdVehiculo: String(mantencion.IdVehiculo),
    Fecha: toDateInputValue(mantencion.Fecha),
    IdTaller: String(mantencion.IdTaller),
    Servicio: mantencion.Servicio,
    MontoTotal: formatIntegerInput(mantencion.MontoTotal),
    Kilometraje: mantencion.Kilometraje == null ? "" : formatIntegerInput(mantencion.Kilometraje),
  };
}

export default function MantencionFormDialog({ open, mode, mantencion, userId, loading, onClose, onSubmit }: Props) {
  const vehiculoService = useMemo(() => new VehiculoService(), []);
  const tallerService = useMemo(() => new TallerService(), []);
  const mantencionService = useMemo(() => new MantencionService(), []);
  const [formValues, setFormValues] = useState<FormValues>(emptyForm);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [talleres, setTalleres] = useState<Taller[]>([]);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [boletas, setBoletas] = useState<File[]>([]);
  const [boletasExistentes, setBoletasExistentes] = useState<BoletaExistente[]>([]);
  const [boletasEliminadas, setBoletasEliminadas] = useState<string[]>([]);
  const [archivoPreview, setArchivoPreview] = useState<ArchivoPreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [cargandoPreview, setCargandoPreview] = useState(false);
  const [boletasMaxFiles, setBoletasMaxFiles] = useState<number | null>(null);
  const boletaCache = useRef(new Map<string, ArchivoCache>());
  const boletaRequests = useRef(new Map<string, Promise<ArchivoCache>>());
  const cacheMantencionId = useRef<number | null>(null);

  const limpiarCacheBoletas = () => {
    boletaCache.current.forEach(({ url }) => URL.revokeObjectURL(url));
    boletaCache.current.clear();
    boletaRequests.current.clear();
  };

  useEffect(() => {
    if (open) {
      if (cacheMantencionId.current !== (mantencion?.Id ?? null)) {
        limpiarCacheBoletas();
        cacheMantencionId.current = mantencion?.Id ?? null;
      }
      setFormValues(mapMantencionToFormValues(mantencion));
      setBoletas([]);
      setBoletasExistentes(obtenerBoletasExistentes(mantencion?.Boleta));
      setBoletasEliminadas([]);
      setArchivoPreview(null);
      setPreviewError(null);
      setUploadError(null);
    } else {
      limpiarCacheBoletas();
      cacheMantencionId.current = null;
    }
  }, [open, mantencion]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const loadOptions = async () => {
      setOptionsError(null);

      try {
        const [vehiculosData, talleresData, maxFiles] = await Promise.all([vehiculoService.fetchAll(), tallerService.fetchAll(), mantencionService.fetchBoletaMaxFiles()]);
        setVehiculos(vehiculosData);
        setTalleres(talleresData);
        setBoletasMaxFiles(maxFiles);
      } catch (error: any) {
        setVehiculos([]);
        setTalleres([]);
        setBoletasMaxFiles(null);
        setOptionsError(error?.message || "No fue posible cargar las opciones o la configuración de archivos");
      }
    };

    void loadOptions();
  }, [mantencionService, open, tallerService, vehiculoService]);

  const handleChange = (field: keyof FormValues) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const vehiculoId = Number(formValues.IdVehiculo);
  const tallerId = Number(formValues.IdTaller);
  const montoTotal = parseIntegerInput(formValues.MontoTotal);
  const kilometraje = formValues.Kilometraje.trim() ? parseIntegerInput(formValues.Kilometraje) : null;
  const selectedVehiculo = vehiculos.find((option) => option.Id === vehiculoId) ?? null;
  const selectedTaller = talleres.find((option) => option.Id === tallerId) ?? null;
  const createIsMissingUser = mode === "create" && !userId;
  const totalArchivos = boletasExistentes.length + boletas.length;
  const limiteArchivosAlcanzado = boletasMaxFiles == null || totalArchivos >= boletasMaxFiles;
  const formIsInvalid =
    !selectedVehiculo || !selectedTaller || !formValues.Fecha || !formValues.Servicio.trim() || !formValues.MontoTotal.trim() || Number.isNaN(montoTotal) || createIsMissingUser;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (formIsInvalid) {
      return;
    }

    const payload: MantencionPayload = {
      IdVehiculo: vehiculoId,
      Fecha: formValues.Fecha,
      IdTaller: tallerId,
      Servicio: formValues.Servicio.trim(),
      MontoTotal: montoTotal,
      Kilometraje: kilometraje,
      BoletaFiles: boletas,
      BoletasEliminadas: boletasEliminadas,
    };

    if (mode === "create" && userId) {
      payload.IdUsuario = userId;
    }

    await onSubmit(payload);
  };

  const cerrarPreview = () => {
    if (archivoPreview && archivoPreview.index >= boletasExistentes.length) {
      URL.revokeObjectURL(archivoPreview.url);
    }
    setArchivoPreview(null);
    setPreviewError(null);
  };

  const cargarBoleta = (boleta: BoletaExistente) => {
    if (!mantencion) {
      return Promise.reject(new Error("No hay una mantención seleccionada"));
    }

    const cacheKey = `${mantencion.Id}:${boleta.fileName}`;
    const cached = boletaCache.current.get(cacheKey);
    if (cached) {
      return Promise.resolve(cached);
    }

    const activeRequest = boletaRequests.current.get(cacheKey);
    if (activeRequest) {
      return activeRequest;
    }

    const request = mantencionService
      .fetchBoleta(mantencion.Id, boleta.fileName)
      .then((blob) => {
        const archivo = {
          url: URL.createObjectURL(blob),
          isPdf: blob.type === "application/pdf" || boleta.fileName.toLowerCase().endsWith(".pdf"),
        };
        boletaCache.current.set(cacheKey, archivo);
        boletaRequests.current.delete(cacheKey);
        return archivo;
      })
      .catch((error) => {
        boletaRequests.current.delete(cacheKey);
        throw error;
      });

    boletaRequests.current.set(cacheKey, request);
    return request;
  };

  const abrirPreviewPorIndice = async (index: number) => {
    const total = boletasExistentes.length + boletas.length;
    if (!total || index < 0 || index >= total || cargandoPreview) {
      return;
    }

    setCargandoPreview(true);
    setPreviewError(null);
    try {
      let name: string;
      let isPdf: boolean;
      let url: string;

      if (index < boletasExistentes.length) {
        if (!mantencion) {
          return;
        }

        const boleta = boletasExistentes[index];
        name = boleta.originalName;
        const archivo = await cargarBoleta(boleta);
        url = archivo.url;
        isPdf = archivo.isPdf;
      } else {
        const file = boletas[index - boletasExistentes.length];
        name = file.name;
        url = URL.createObjectURL(file);
        isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      }

      if (archivoPreview && archivoPreview.index >= boletasExistentes.length) {
        URL.revokeObjectURL(archivoPreview.url);
      }
      setArchivoPreview({ name, url, isPdf, index });
    } catch (error: any) {
      setPreviewError(error?.response?.data?.Mensaje || error?.message || "No fue posible abrir el archivo");
    } finally {
      setCargandoPreview(false);
    }
  };

  useEffect(() => {
    if (!open || !mantencion || !boletasExistentes.length) {
      return;
    }

    void Promise.allSettled(boletasExistentes.map(cargarBoleta));
  }, [open, mantencion, boletasExistentes, mantencionService]);

  const navegarPreview = (direction: -1 | 1) => {
    if (!archivoPreview) {
      return;
    }

    const total = boletasExistentes.length + boletas.length;
    const nextIndex = (archivoPreview.index + direction + total) % total;
    void abrirPreviewPorIndice(nextIndex);
  };

  useEffect(() => {
    if (!archivoPreview) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navegarPreview(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        navegarPreview(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [archivoPreview, boletas, boletasExistentes, cargandoPreview, mantencion]);

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="md">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{mode === "create" ? "Agregar mantención" : "Editar mantención"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {createIsMissingUser && <Alert severity="warning">No se encontró el usuario autenticado para registrar la mantención.</Alert>}
            {optionsError && <Alert severity="error">{optionsError}</Alert>}
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <Autocomplete
                options={vehiculos}
                value={selectedVehiculo}
                isOptionEqualToValue={(option, value) => option.Id === value.Id}
                getOptionLabel={(option) => `${option.Marca?.Marca ?? ""} ${option.Modelo?.Modelo ?? ""}`}
                noOptionsText="No hay vehículos disponibles"
                onChange={(_, value) => {
                  setFormValues((prev) => ({ ...prev, IdVehiculo: value ? String(value.Id) : "" }));
                }}
                fullWidth
                renderInput={(params) => <TextField {...params} label="Vehículo" required />}
              />
              <Autocomplete
                options={talleres}
                value={selectedTaller}
                isOptionEqualToValue={(option, value) => option.Id === value.Id}
                getOptionLabel={(option) => `${option.Nombre}`}
                noOptionsText="No hay talleres disponibles"
                onChange={(_, value) => {
                  setFormValues((prev) => ({ ...prev, IdTaller: value ? String(value.Id) : "" }));
                }}
                fullWidth
                renderInput={(params) => <TextField {...params} label="Taller" required />}
              />
            </Stack>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <TextField label="Fecha" type="date" value={formValues.Fecha} onChange={handleChange("Fecha")} required fullWidth InputLabelProps={{ shrink: true }} />
              <TextField
                label="Monto total"
                value={formValues.MontoTotal}
                onChange={(event) => setFormValues((prev) => ({ ...prev, MontoTotal: formatIntegerInput(event.target.value) }))}
                required
                fullWidth
                slotProps={{ htmlInput: { inputMode: "numeric" } }}
              />
              <TextField
                label="Kilometraje"
                value={formValues.Kilometraje}
                onChange={(event) => setFormValues((prev) => ({ ...prev, Kilometraje: formatIntegerInput(event.target.value) }))}
                fullWidth
                slotProps={{ htmlInput: { inputMode: "numeric" } }}
              />
            </Stack>
            <TextField label="Servicio" value={formValues.Servicio} onChange={handleChange("Servicio")} required fullWidth />
            <Stack spacing={1}>
              <Button component="label" variant="outlined" startIcon={<AttachFileIcon />} fullWidth disabled={loading || limiteArchivosAlcanzado}>
                Seleccionar boletas o documentos{boletasMaxFiles != null ? ` (${totalArchivos}/${boletasMaxFiles})` : ""}
                <input
                  type="file"
                  hidden
                  multiple
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    const seleccionados = Array.from(event.target.files ?? []);
                    const disponibles = boletasMaxFiles == null ? 0 : boletasMaxFiles - totalArchivos;
                    if (seleccionados.length > disponibles) {
                      setUploadError(`Puedes adjuntar como máximo ${boletasMaxFiles} archivos.`);
                      setBoletas((prev) => [...prev, ...seleccionados.slice(0, disponibles)]);
                    } else {
                      setUploadError(null);
                      setBoletas((prev) => [...prev, ...seleccionados]);
                    }
                    event.target.value = "";
                  }}
                />
              </Button>
              {uploadError && <Alert severity="warning">{uploadError}</Alert>}
              {(boletas.length > 0 || boletasExistentes.length > 0) && (
                <List dense disablePadding>
                  {boletasExistentes.map((boleta) => (
                    <ListItem
                      key={boleta.fileName}
                      divider
                      secondaryAction={
                        <Stack direction="row" spacing={0.5}>
                          <IconButton
                            type="button"
                            edge="end"
                            aria-label={`Ver ${boleta.originalName}`}
                            onClick={() => void abrirPreviewPorIndice(boletasExistentes.indexOf(boleta))}
                            disabled={loading || cargandoPreview}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            type="button"
                            edge="end"
                            aria-label={`Eliminar ${boleta.originalName}`}
                            color="error"
                            onClick={() => {
                              setBoletasExistentes((prev) => prev.filter((item) => item.fileName !== boleta.fileName));
                              setBoletasEliminadas((prev) => [...prev, boleta.fileName]);
                            }}
                            disabled={loading}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      }
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={boleta.originalName} secondary="Cargado" />
                    </ListItem>
                  ))}
                  {boletas.map((file, index) => (
                    <ListItem
                      key={`${file.name}-${file.lastModified}`}
                      divider
                      secondaryAction={
                        <Stack direction="row" spacing={0.5}>
                          <IconButton
                            type="button"
                            edge="end"
                            aria-label={`Ver ${file.name}`}
                            onClick={() => void abrirPreviewPorIndice(boletasExistentes.length + index)}
                            disabled={loading}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            type="button"
                            edge="end"
                            aria-label={`Eliminar ${file.name}`}
                            color="error"
                            onClick={() => setBoletas((prev) => prev.filter((_, fileIndex) => fileIndex !== index))}
                            disabled={loading}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      }
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <UploadFileIcon color="primary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={file.name} secondary="Pendiente de subir" />
                    </ListItem>
                  ))}
                </List>
              )}
              {previewError && <Alert severity="error">{previewError}</Alert>}
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || formIsInvalid}>
            {loading ? "Guardando..." : mode === "create" ? "Crear" : "Guardar cambios"}
          </Button>
        </DialogActions>
      </form>
      <Dialog open={Boolean(archivoPreview)} onClose={cerrarPreview} fullWidth maxWidth="lg">
        <DialogTitle>
          {archivoPreview?.name}
          {archivoPreview && ` (${archivoPreview.index + 1}/${boletasExistentes.length + boletas.length})`}
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {archivoPreview &&
            (archivoPreview.isPdf ? (
              <Box component="iframe" src={archivoPreview.url} title={`Vista previa de ${archivoPreview.name}`} sx={{ border: 0, width: "100%", height: "70vh" }} />
            ) : (
              <Box component="img" src={archivoPreview.url} alt={archivoPreview.name} sx={{ display: "block", maxWidth: "100%", maxHeight: "75vh", mx: "auto" }} />
            ))}
        </DialogContent>
        <DialogActions>
          <Button type="button" startIcon={<ArrowBackIosNewIcon />} onClick={() => navegarPreview(-1)} disabled={cargandoPreview}>
            Anterior
          </Button>
          <Button type="button" endIcon={<ArrowForwardIosIcon />} onClick={() => navegarPreview(1)} disabled={cargandoPreview}>
            Siguiente
          </Button>
          <Button type="button" onClick={cerrarPreview}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
}
