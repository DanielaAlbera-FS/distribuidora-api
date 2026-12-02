// Router de usuarios. El login es la ÚNICA ruta pública de toda la API.
import express from "express";
import { checkSchema } from "express-validator";
import usuariosController from "../controllers/usuariosController.js";
import { verificarToken, permitirRoles } from "../middlewares/autenticacion.js";
import { limitarLogin } from "../middlewares/limitarLogin.js";
import { SOLO_ADMIN } from "../utils/permisos.js";
import {
  cambiarPasswordValidationSchema,
  idUsuarioValidationSchema,
  loginValidationSchema,
  usuarioActualizarValidationSchema,
  usuarioValidationSchema,
} from "../utils/usuariosValidationSchema.js";

const router = express.Router();

// PÚBLICA: iniciar sesión (con límite de intentos).
router.post("/login", limitarLogin, checkSchema(loginValidationSchema, ["body"]), usuariosController.login);

// Desde acá, todo exige token válido.
router.use(verificarToken);

// Cualquier usuario con sesión: ver sus datos y cambiar su propia contraseña. (Van antes que /:id.)
router.get("/me", usuariosController.perfil);
router.patch(
  "/me/password",
  checkSchema(cambiarPasswordValidationSchema, ["body"]),
  usuariosController.cambiarPassword
);

// Administración de cuentas: solo ADMIN.
router.get("/", permitirRoles(...SOLO_ADMIN), usuariosController.consultar);
router.post("/", permitirRoles(...SOLO_ADMIN), checkSchema(usuarioValidationSchema, ["body"]), usuariosController.crear);
router
  .route("/:id")
  .patch(
    permitirRoles(...SOLO_ADMIN),
    checkSchema(idUsuarioValidationSchema, ["params"]),
    checkSchema(usuarioActualizarValidationSchema, ["body"]),
    usuariosController.actualizar
  )
  .delete(
    permitirRoles(...SOLO_ADMIN),
    checkSchema(idUsuarioValidationSchema, ["params"]),
    usuariosController.eliminar
  );

export default router;
