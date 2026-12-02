// Router de productos: asocia cada método HTTP y ruta con un método del controller.
import express from "express";
import { checkSchema } from "express-validator";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { GESTION, TODOS } from "../utils/permisos.js";
import productosController from "../controllers/productosController.js";
import {
  idProductoValidationSchema,
  productoValidationSchema,
  stockMaxValidationSchema,
} from "../utils/productosValidationSchema.js";

const router = express.Router();

// Rutas sin parámetros: /productos
router.get("/", permitirRoles(...TODOS), checkSchema(stockMaxValidationSchema, ["query"]), productosController.consultar);
router.post("/", permitirRoles(...GESTION), checkSchema(productoValidationSchema, ["body"]), productosController.crear);

// Reporte de agregación. Va ANTES de /:id para que "resumen" no se tome como un id.
router.get("/resumen", permitirRoles(...TODOS), productosController.resumen);

// Rutas con parámetro: /productos/:id
router.route("/:id")
  .get(permitirRoles(...TODOS), checkSchema(idProductoValidationSchema, ["params"]), productosController.consultarDetalle)
  .put(
    permitirRoles(...GESTION),
    checkSchema(idProductoValidationSchema, ["params"]),
    checkSchema(productoValidationSchema, ["body"]),
    productosController.actualizar
  )
  .patch(permitirRoles(...GESTION), checkSchema(idProductoValidationSchema, ["params"]), productosController.actualizarParte)
  .delete(permitirRoles(...GESTION), checkSchema(idProductoValidationSchema, ["params"]), productosController.eliminar);

export default router;