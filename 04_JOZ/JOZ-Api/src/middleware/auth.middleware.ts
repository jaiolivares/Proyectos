import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import { respuestaError } from "../dtos/utils/respuesta.dto";
import { ACCESS_TOKEN_COOKIE, readCookie } from "../utils/authCookie";

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authorizationHeader = req.headers.authorization;
  const [scheme, bearerToken] = authorizationHeader?.trim().split(/\s+/) ?? [];
  const token = readCookie(req, ACCESS_TOKEN_COOKIE) ?? (scheme?.toLowerCase() === "bearer" ? bearerToken : null);

  if (!token) {
    return res.status(401).json(
      respuestaError<null>(authorizationHeader ? "Token de acceso inválido" : "Token de acceso requerido"),
    );
  }

  try {
    res.locals.auth = jwt.verify(token, config.jwt.secret as jwt.Secret);
    next();
  } catch {
    return res.status(401).json(respuestaError<null>("ERROR: Token de acceso inválido"));
  }
};
