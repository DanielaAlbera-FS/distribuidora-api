import express from "express";
import { checkSchema } from "express-validator";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { GESTION, TODOS } from "../utils/permisos.js";
import companiasEnvioController from "../controllers/companiasEnvioController.js";
import { companiaEnvioValidationSchema } from "../utils/companiasEnvioValidationSchema.js";
import { idValidationSchema } from "../utils/clientesValidationSchema.js";

const router = express.Router();

router.get("/", permitirRoles(...TODOS), companiasEnvioController.consultar);
router.post("/", permitirRoles(...GESTION), checkSchema(companiaEnvioValidationSchema, ["body"]), companiasEnvioController.crear);

router
  .route("/:id")
  .get(permitirRoles(...TODOS), checkSchema(idValidationSchema, ["params"]), companiasEnvioController.consultarDetalle)
  .put(
    permitirRoles(...GESTION),
    checkSchema(idValidationSchema, ["params"]),
    checkSchema(companiaEnvioValidationSchema, ["body"]),
    companiasEnvioController.actualizar
  )
  .patch(permitirRoles(...GESTION), checkSchema(idValidationSchema, ["params"]), companiasEnvioController.actualizarParte)
  .delete(permitirRoles(...GESTION), checkSchema(idValidationSchema, ["params"]), companiasEnvioController.eliminar);

export default router;