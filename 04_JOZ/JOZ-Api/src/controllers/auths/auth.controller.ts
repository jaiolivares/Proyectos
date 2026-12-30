import { Request, Response } from "express";
import { UsuarioDto } from "../../dtos/usuarios/usuario/usuario.dto";
import type { Respuesta } from "../../dtos/utils/respuesta.dto";
import { respuestaError, respuestaOk } from "../../dtos/utils/respuesta.dto";
import { AuthCommandService } from "../../services/commands/auths/auth/auth.command.service";
import {
  clearAuthCookies,
  readCookie,
  REFRESH_TOKEN_COOKIE,
  setAccessTokenCookie,
  setRefreshTokenCookie,
} from "../../utils/authCookie";

export class AuthController {
  private authCommandService: AuthCommandService;

  constructor(authCommandService: AuthCommandService) {
    this.authCommandService = authCommandService;
  }

  public async login(req: Request<{}, {}, { NombreUsuario: string; Password: string }>, res: Response<Respuesta<{ usuario: UsuarioDto }>>): Promise<Response<Respuesta<{ usuario: UsuarioDto }>>> {
    const { NombreUsuario, Password } = req.body;
    if (!NombreUsuario || !Password) {
      return res.status(400).json(respuestaError<{ usuario: UsuarioDto }>("NombreUsuario y Password son obligatorios"));
    }

    const result = await this.authCommandService.login(NombreUsuario, Password);
    if (!result) {
      return res.status(401).json(respuestaError<{ usuario: UsuarioDto }>("Credenciales inválidas"));
    }

    setAccessTokenCookie(res, result.token);
    if (result.accestoken) {
      setRefreshTokenCookie(res, result.accestoken);
    }

    return res.status(200).json(respuestaOk({ usuario: result.usuario }, "Login exitoso"));
  }

  public validate(_req: Request, res: Response<Respuesta<boolean>>): Response<Respuesta<boolean>> {
    return res.status(200).json(respuestaOk<boolean>(true, "Token válido"));
  }

  public async refresh(req: Request, res: Response<Respuesta<boolean>>): Promise<Response<Respuesta<boolean>>> {
    const accestoken = readCookie(req, REFRESH_TOKEN_COOKIE);
    if (!accestoken) {
      return res.status(401).json(respuestaError<boolean>("Token de refresco requerido"));
    }

    const result = await this.authCommandService.refreshAccesToken(accestoken);
    if (!result) {
      clearAuthCookies(res);
      return res.status(401).json(respuestaError<boolean>("Token de refresco inválido o expirado"));
    }

    setAccessTokenCookie(res, result.token);
    return res.status(200).json(respuestaOk(true, "Token renovado"));
  }

  public logout(_req: Request, res: Response<Respuesta<boolean>>): Response<Respuesta<boolean>> {
    clearAuthCookies(res);
    return res.status(200).json(respuestaOk(true, "Sesión cerrada"));
  }
}
