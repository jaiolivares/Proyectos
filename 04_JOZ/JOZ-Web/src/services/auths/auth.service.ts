import http from "../../api/httpClient";
import { ApiResponse } from "../../models/api";
import { LoginRequest, User } from "../../models/auths/user";

type LoginApiPayload = {
  usuario: User;
};

export interface IAuthService {
  login(payload: LoginRequest): Promise<User>;
  validateSession(): Promise<boolean>;
  logout(): Promise<void>;
}

export class AuthService implements IAuthService {
  constructor(private readonly httpClient = http) {}

  async login(payload: LoginRequest): Promise<User> {
    const resp = await this.httpClient.post<ApiResponse<LoginApiPayload>>("/auth/login", payload);
    const authData = resp.data.Dato;

    if (!authData?.usuario) {
      throw new Error(resp.data.Mensaje || "Respuesta de autenticación inválida");
    }

    return authData.usuario;
  }

  async validateSession(): Promise<boolean> {
    const resp = await this.httpClient.get<ApiResponse<boolean>>("/auth/validate");
    if (resp.data.EjecucionCorrecta !== true || resp.data.Dato !== true) {
      return false;
    }

    return true;
  }

  async logout(): Promise<void> {
    await this.httpClient.post("/auth/logout");
  }
}
