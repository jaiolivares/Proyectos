import { LoginRequest } from "../../../src/models/auths/user";
import { AuthService } from "../../../src/services/auths/auth.service";

describe("AuthService", () => {
  const payload: LoginRequest = {
    NombreUsuario: "jai",
    Password: "123",
  };

  it("mapea la respuesta de login al modelo User", async () => {
    const httpClient = {
      post: vi.fn().mockResolvedValue({
        data: {
          Mensaje: "OK",
          Dato: {
            usuario: {
              Id: 1,
              NombreUsuario: "jai",
              Nombre: "Javier",
              Email: "jai@example.com",
            },
          },
        },
      }),
    };

    const service = new AuthService(httpClient as any);

    await expect(service.login(payload)).resolves.toEqual({
      Id: 1,
      NombreUsuario: "jai",
      Nombre: "Javier",
      Email: "jai@example.com",
    });
  });

  it("falla cuando la API no retorna usuario", async () => {
    const httpClient = {
      post: vi.fn().mockResolvedValue({
        data: {
          Mensaje: "Respuesta invalida",
          Dato: null,
        },
      }),
    };

    const service = new AuthService(httpClient as any);

    await expect(service.login(payload)).rejects.toThrow("Respuesta invalida");
  });

  it("valida la sesión almacenada contra la API", async () => {
    const httpClient = {
      get: vi.fn().mockResolvedValue({
        data: {
          EjecucionCorrecta: true,
          Mensaje: "Token válido",
          Dato: true,
        },
      }),
    };

    const service = new AuthService(httpClient as any);

    await expect(service.validateSession()).resolves.toBe(true);
    expect(httpClient.get).toHaveBeenCalledWith("/auth/validate");
  });

  it("cierra la sesión mediante la API", async () => {
    const httpClient = {
      post: vi.fn().mockResolvedValue({ data: {} }),
    };
    const service = new AuthService(httpClient as any);

    await service.logout();

    expect(httpClient.post).toHaveBeenCalledWith("/auth/logout");
  });
});
