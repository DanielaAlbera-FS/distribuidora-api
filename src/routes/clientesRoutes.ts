import express from "express";
import { checkSchema } from "express-validator";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { GESTION, TODOS } from "../utils/permisos.js";
import clientesController from "../controllers/clientesController.js";
import { clienteValidationSchema, idValidationSchema } from "../utils/clientesValidationSchema.js";

const router = express.Router();

// Rutas sin parámetros (/clientes)
router.get("/", permitirRoles(...TODOS), clientesController.consultar);
router.post("/", permitirRoles(...TODOS), checkSchema(clienteValidationSchema, ["body"]), clientesController.crear);

// Rutas con parámetro (/clientes/:id)
router
  .route("/:id")
  .get(permitirRoles(...TODOS), checkSchema(idValidationSchema, ["params"]), clientesController.consultarDetalle)
  .put(
    permitirRoles(...TODOS),
    checkSchema(idValidationSchema, ["params"]),
    checkSchema(clienteValidationSchema, ["body"]),
    clientesController.actualizar
  )
  .patch(permitirRoles(...TODOS), checkSchema(idValidationSchema, ["params"]), clientesController.actualizarParte)
  .delete(permitirRoles(...GESTION), checkSchema(idValidationSchema, ["params"]), clientesController.eliminar);

export default router;