import { fireEvent, render, screen } from "@testing-library/react";
import Modelos from "../../../src/pages/vehiculos/Modelos";

const sampleModelo = {
  Id: 10,
  IdTipoVehiculo: 1,
  Modelo: "Modelo Mock",
  Descripcion: "Descripción mock",
};

const submitPayload = {
  IdTipoVehiculo: 2,
  Modelo: "Payload Mock",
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
  modelos: [sampleModelo],
  loading: false,
  submitting: false,
  error: null,
  success: "Operación ok",
  formMode: "create" as const,
  formOpen: true,
  selectedModelo: sampleModelo,
  deleteTarget: sampleModelo,
  loadModelos: vi.fn().mockResolvedValue(undefined),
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

vi.mock("../../../src/hooks/useModelosCrud", () => ({
  useModelosCrud: () => crudHookMock,
}));

vi.mock("../../../src/components/vehiculos/modelos/ModelosPageHeader", () => ({
  default: ({ displayName }: { displayName?: string }) => <div data-testid="page-header">{displayName}</div>,
}));

vi.mock("../../../src/components/vehiculos/modelos/ModelosFilters", () => ({
  default: ({ onReload, onCreate }: { onReload: () => void; onCreate: () => void }) => (
    <div>
      <button onClick={onReload}>recargar</button>
      <button onClick={onCreate}>crear</button>
    </div>
  ),
}));

vi.mock("../../../src/components/vehiculos/modelos/ModelosMessage", () => ({
  default: ({ onEdit, onDelete, onCloseSuccess }: { onEdit: (modelo: typeof sampleModelo) => void; onDelete: (modelo: typeof sampleModelo) => void; onCloseSuccess: () => void }) => (
    <div>
      <button onClick={() => onEdit(sampleModelo)}>editar</button>
      <button onClick={() => onDelete(sampleModelo)}>eliminar</button>
      <button onClick={onCloseSuccess}>cerrar-exito</button>
    </div>
  ),
}));

vi.mock("../../../src/components/vehiculos/modelos/ModeloFormDialog", () => ({
  default: ({ onClose, onSubmit }: { onClose: () => void; onSubmit: (payload: typeof submitPayload) => Promise<void> }) => (
    <div>
      <button onClick={onClose}>cerrar-form</button>
      <button onClick={() => void onSubmit(submitPayload)}>guardar-form</button>
    </div>
  ),
}));

vi.mock("../../../src/components/vehiculos/modelos/ModeloDeleteDialog", () => ({
  default: ({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => Promise<void> }) => (
    <div>
      <button onClick={onClose}>cerrar-delete</button>
      <button onClick={() => void onConfirm()}>confirmar-delete</button>
    </div>
  ),
}));

describe("Modelos page", () => {
  beforeEach(() => {
    crudHookMock.loadModelos.mockClear();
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
    render(<Modelos />);

    expect(screen.getByTestId("page-header")).toHaveTextContent("Javier");
  });

  it("conecta las acciones de la página con el hook de modelos", () => {
    render(<Modelos />);

    fireEvent.click(screen.getByRole("button", { name: "recargar" }));
    fireEvent.click(screen.getByRole("button", { name: "crear" }));
    fireEvent.click(screen.getByRole("button", { name: "editar" }));
    fireEvent.click(screen.getByRole("button", { name: "eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "cerrar-exito" }));
    fireEvent.click(screen.getByRole("button", { name: "cerrar-form" }));
    fireEvent.click(screen.getByRole("button", { name: "guardar-form" }));
    fireEvent.click(screen.getByRole("button", { name: "cerrar-delete" }));
    fireEvent.click(screen.getByRole("button", { name: "confirmar-delete" }));

    expect(crudHookMock.loadModelos).toHaveBeenCalledTimes(1);
    expect(crudHookMock.openCreateForm).toHaveBeenCalledTimes(1);
    expect(crudHookMock.openEditForm).toHaveBeenCalledWith(sampleModelo);
    expect(crudHookMock.openDeleteDialog).toHaveBeenCalledWith(sampleModelo);
    expect(crudHookMock.clearSuccess).toHaveBeenCalledTimes(1);
    expect(crudHookMock.closeForm).toHaveBeenCalledTimes(1);
    expect(crudHookMock.submitForm).toHaveBeenCalledWith(submitPayload);
    expect(crudHookMock.closeDeleteDialog).toHaveBeenCalledTimes(1);
    expect(crudHookMock.confirmDelete).toHaveBeenCalledTimes(1);
  });
});
