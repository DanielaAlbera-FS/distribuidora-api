import express from "express";
import { checkSchema } from "express-validator";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { GESTION, SOLO_ADMIN } from "../utils/permisos.js";
import empleadosController from "../controllers/empleadosController.js";
import { empleadoValidationSchema } from "../utils/empleadosValidationSchema.js";
import { idValidationSchema } from "../utils/clientesValidationSchema.js";

const router = express.Router();

// Endpoints sin ID
router.get("/", permitirRoles(...GESTION), empleadosController.consultar);
router.post("/", permitirRoles(...SOLO_ADMIN), checkSchema(empleadoValidationSchema, ["body"]), empleadosController.crear);

// Endpoints con ID
router
  .route("/:id")
  .get(permitirRoles(...GESTION), checkSchema(idValidationSchema, ["params"]), empleadosController.consultarDetalle)
  .put(
    permitirRoles(...SOLO_ADMIN),
    checkSchema(idValidationSchema, ["params"]),
    checkSchema(empleadoValidationSchema, ["body"]),
    empleadosController.actualizar
  )
  .patch(permitirRoles(...SOLO_ADMIN), checkSchema(idValidationSchema, ["params"]), empleadosController.actualizarParte)
  .delete(permitirRoles(...SOLO_ADMIN), checkSchema(idValidationSchema, ["params"]), empleadosController.eliminar);

export default router;