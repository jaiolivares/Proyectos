import { fireEvent, render, screen } from "@testing-library/react";
import Marcas from "../../../src/pages/vehiculos/Marcas";

const sampleMarca = {
  Id: 10,
  Marca: "Marca Mock",
  Descripcion: "Descripción mock",
};

const submitPayload = {
  Marca: "Payload Mock",
  Descripcion: "Descripción payload",
};

const authContextMock = {
  user: {
    Id: 1,
    NombreUsuario: "jai",
    Nombre: "Javier",
    Email: "jai@example.com",
    token: "token",
  },
};

const crudHookMock = {
  marcas: [sampleMarca],
  loading: false,
  submitting: false,
  error: null,
  success: "Operación ok",
  formMode: "create" as const,
  formOpen: true,
  selectedMarca: sampleMarca,
  deleteTarget: sampleMarca,
  loadMarcas: vi.fn().mockResolvedValue(undefined),
  openCreateForm: vi.fn(),
  openEditForm: vi.fn(),
  closeForm: vi.fn(),
  openDeleteDialog: vi.fn(),
  closeDeleteDialog: vi.fn(),
  submitForm: vi.fn().mockResolvedValue(undefined),
  confirmDelete: vi.fn().mockResolvedValue(undefined),
  clearSuccess: vi.fn(),
};

vi.mock("../../../src/contexts/AuthContext", () => ({
  useAuthContext: () => authContextMock,
}));

vi.mock("../../../src/hooks/useMarcasCrud", () => ({
  useMarcasCrud: () => crudHookMock,
}));

vi.mock("../../../src/components/vehiculos/marcas/MarcasPageHeader", () => ({
  default: ({ displayName }: { displayName?: string }) => <div data-testid="page-header">{displayName}</div>,
}));

vi.mock("../../../src/components/vehiculos/marcas/MarcasFilters", () => ({
  default: ({ onReload, onCreate }: { onReload: () => void; onCreate: () => void }) => (
    <div>
      <button onClick={onReload}>recargar</button>
      <button onClick={onCreate}>crear</button>
    </div>
  ),
}));

vi.mock("../../../src/components/vehiculos/marcas/MarcasMessage", () => ({
  default: ({ onEdit, onDelete, onCloseSuccess }: { onEdit: (marca: typeof sampleMarca) => void; onDelete: (marca: typeof sampleMarca) => void; onCloseSuccess: () => void }) => (
    <div>
      <button onClick={() => onEdit(sampleMarca)}>editar</button>
      <button onClick={() => onDelete(sampleMarca)}>eliminar</button>
      <button onClick={onCloseSuccess}>cerrar-exito</button>
    </div>
  ),
}));

vi.mock("../../../src/components/vehiculos/marcas/MarcaFormDialog", () => ({
  default: ({ onClose, onSubmit }: { onClose: () => void; onSubmit: (payload: typeof submitPayload) => Promise<void> }) => (
    <div>
      <button onClick={onClose}>cerrar-form</button>
      <button onClick={() => void onSubmit(submitPayload)}>guardar-form</button>
    </div>
  ),
}));

vi.mock("../../../src/components/vehiculos/marcas/MarcaDeleteDialog", () => ({
  default: ({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => Promise<void> }) => (
    <div>
      <button onClick={onClose}>cerrar-delete</button>
      <button onClick={() => void onConfirm()}>confirmar-delete</button>
    </div>
  ),
}));

describe("Marcas page", () => {
  beforeEach(() => {
    crudHookMock.loadMarcas.mockClear();
    crudHookMock.openCreateForm.mockClear();
    crudHookMock.openEditForm.mockClear();
    crudHookMock.closeForm.mockClear();
    crudHookMock.openDeleteDialog.mockClear();
    crudHookMock.closeDeleteDialog.mockClear();
    crudHookMock.submitForm.mockClear();
    crudHookMock.confirmDelete.mockClear();
    crudHookMock.clearSuccess.mockClear();
  });

  it("muestra el displayName obtenido desde auth context", () => {
    render(<Marcas />);

    expect(screen.getByTestId("page-header")).toHaveTextContent("Javier");
  });

  it("conecta las acciones de la página con el hook de marcas", () => {
    render(<Marcas />);

    fireEvent.click(screen.getByRole("button", { name: "recargar" }));
    fireEvent.click(screen.getByRole("button", { name: "crear" }));
    fireEvent.click(screen.getByRole("button", { name: "editar" }));
    fireEvent.click(screen.getByRole("button", { name: "eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "cerrar-exito" }));
    fireEvent.click(screen.getByRole("button", { name: "cerrar-form" }));
    fireEvent.click(screen.getByRole("button", { name: "guardar-form" }));
    fireEvent.click(screen.getByRole("button", { name: "cerrar-delete" }));
    fireEvent.click(screen.getByRole("button", { name: "confirmar-delete" }));

    expect(crudHookMock.loadMarcas).toHaveBeenCalledTimes(1);
    expect(crudHookMock.openCreateForm).toHaveBeenCalledTimes(1);
    expect(crudHookMock.openEditForm).toHaveBeenCalledWith(sampleMarca);
    expect(crudHookMock.openDeleteDialog).toHaveBeenCalledWith(sampleMarca);
    expect(crudHookMock.clearSuccess).toHaveBeenCalledTimes(1);
    expect(crudHookMock.closeForm).toHaveBeenCalledTimes(1);
    expect(crudHookMock.submitForm).toHaveBeenCalledWith(submitPayload);
    expect(crudHookMock.closeDeleteDialog).toHaveBeenCalledTimes(1);
    expect(crudHookMock.confirmDelete).toHaveBeenCalledTimes(1);
  });
});
