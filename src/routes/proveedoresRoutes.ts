import express from "express";
import { checkSchema } from "express-validator";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { GESTION } from "../utils/permisos.js";
import proveedoresController from "../controllers/proveedoresController.js";
import { proveedorValidationSchema } from "../utils/proveedoresValidationSchema.js";
import { idValidationSchema } from "../utils/clientesValidationSchema.js";

const router = express.Router();

// Rutas sin parámetros
router.get("/", permitirRoles(...GESTION), proveedoresController.consultar);
router.post("/", permitirRoles(...GESTION), checkSchema(proveedorValidationSchema, ["body"]), proveedoresController.crear);

// Rutas con parámetro :id
router
  .route("/:id")
  .get(permitirRoles(...GESTION), checkSchema(idValidationSchema, ["params"]), proveedoresController.consultarDetalle)
  .put(
    permitirRoles(...GESTION),
    checkSchema(idValidationSchema, ["params"]),
    checkSchema(proveedorValidationSchema, ["body"]),
    proveedoresController.actualizar
  )
  .patch(permitirRoles(...GESTION), checkSchema(idValidationSchema, ["params"]), proveedoresController.actualizarParte)
  .delete(permitirRoles(...GESTION), checkSchema(idValidationSchema, ["params"]), proveedoresController.eliminar);

export default router;