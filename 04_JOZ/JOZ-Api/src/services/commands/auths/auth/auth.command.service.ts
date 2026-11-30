import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../../../config";
import { LoginResponseDto } from "../../../../dtos/auths/auth/authResponse.dto";
import { UsuarioQueryService } from "../../../queries/usuarios/usuario/usuario.query.service";

export class AuthCommandService {
  private usuarioQueryService: UsuarioQueryService;

  constructor(usuarioQueryService?: UsuarioQueryService) {
    this.usuarioQueryService = usuarioQueryService ?? new UsuarioQueryService();
  }

  public async encriptarPassword(password: string): Promise<string> {
    const saltRounds = config.saltRounds;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    return hashedPassword;
  }

  public async login(NombreUsuario: string, Password: string): Promise<LoginResponseDto | null> {
    //TODO: Validar que el usuario este Activo
    //TODO: Validar que el usuario no este Bloqueado

    const user = await this.usuarioQueryService.obtenerPorNombreUsuario(NombreUsuario);
    if (!user) {
      return null;
    }

    const match = await bcrypt.compare(Password, user.Password);
    if (!match) {
      return null;
    }

    const payload = { Id: user.Id, NombreUsuario: user.NombreUsuario };
    const token = jwt.sign(payload as any, config.jwt.secret as any, { expiresIn: config.jwt.expiresIn } as any);

    // generar accestoken (refresh token) con distinto secreto y 2h de vigencia
    const accestoken = jwt.sign(payload as any, config.jwt.refreshSecret as any, { expiresIn: config.jwt.refreshExpiresIn } as any);

    user.Password = "";
    return { token, accestoken, usuario: user } as LoginResponseDto;
  }

  public async refreshAccesToken(accestoken: string): Promise<{ token: string } | null> {
    try {
      const payload = jwt.verify(accestoken, config.jwt.refreshSecret as any) as any;
      const newToken = jwt.sign({ Id: payload.Id, NombreUsuario: payload.NombreUsuario } as any, config.jwt.secret as any, { expiresIn: config.jwt.expiresIn } as any);
      return { token: newToken };
    } catch (err) {
      return null;
    }
  }
}
