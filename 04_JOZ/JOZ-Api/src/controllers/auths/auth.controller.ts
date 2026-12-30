import { Request, Response } from "express";
import { LoginResponseDto } from "../../dtos/auths/auth/authResponse.dto";
import type { Respuesta } from "../../dtos/utils/respuesta.dto";
import { respuestaError, respuestaOk } from "../../dtos/utils/respuesta.dto";
import { AuthCommandService } from "../../services/commands/auths/auth/auth.command.service";

export class AuthController {
  private authCommandService: AuthCommandService;

  constructor(authCommandService: AuthCommandService) {
    this.authCommandService = authCommandService;
  }

  public async login(req: Request<{}, {}, { NombreUsuario: string; Password: string }>, res: Response<Respuesta<LoginResponseDto>>): Promise<Response<Respuesta<LoginResponseDto>>> {
    const { NombreUsuario, Password } = req.body;
    if (!NombreUsuario || !Password) {
      return res.status(400).json(respuestaError<LoginResponseDto>("NombreUsuario y Password son obligatorios"));
    }

    const result = await this.authCommandService.login(NombreUsuario, Password);
    if (!result) {
      return res.status(401).json(respuestaError<LoginResponseDto>("Credenciales inválidas"));
    }

    return res.status(200).json(respuestaOk<LoginResponseDto>(result, "Login exitoso"));
  }

  public validate(_req: Request, res: Response<Respuesta<boolean>>): Response<Respuesta<boolean>> {
    return res.status(200).json(respuestaOk<boolean>(true, "Token válido"));
  }

  public async refresh(req: Request<{}, {}, { accestoken: string }>, res: Response<Respuesta<{ token: string }>>): Promise<Response<Respuesta<{ token: string }>>> {
    const { accestoken } = req.body;
    if (!accestoken) {
      return res.status(400).json(respuestaError<{ token: string }>("accestoken es requerido"));
    }

    const result = await this.authCommandService.refreshAccesToken(accestoken);
    if (!result) {
      return res.status(401).json(respuestaError<{ token: string }>("accestoken inválido o expirado"));
    }

    return res.status(200).json(respuestaOk<{ token: string }>(result, "Token renovado"));
  }
}
