import { Router } from "express";
import { AuthController } from "../../controllers/auths/auth.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { AuthCommandService } from "../../services/commands/auths/auth/auth.command.service";
import { UsuarioQueryService } from "../../services/queries/usuarios/usuario/usuario.query.service";
import { createRateLimiter } from "../../utils/rateLimiter";

const router = Router();
const usuarioQueryService = new UsuarioQueryService();
const authCommandService = new AuthCommandService(usuarioQueryService);

const authController = new AuthController(authCommandService);

const loginLimiter = createRateLimiter({
  windowMs: 5,
  max: 5,
});

router.post("/login", loginLimiter, authController.login.bind(authController));
router.get("/validate", authMiddleware, authController.validate.bind(authController));
router.post("/refresh", loginLimiter, authController.refresh.bind(authController));
router.post("/logout", authController.logout.bind(authController));

export default router;
