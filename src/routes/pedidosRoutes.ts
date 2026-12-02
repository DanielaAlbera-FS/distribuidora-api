// Router de pedidos: asocia cada método HTTP y ruta con un método del controller.
import express from "express";
import { checkSchema } from "express-validator";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { GESTION, TODOS } from "../utils/permisos.js";
import pedidosController from "../controllers/pedidosController.js";
import comprobantesController from "../controllers/comprobantesController.js";
import {
  consultaPedidosValidationSchema,
  idLineaValidationSchema,
  idPedidoValidationSchema,
  lineaActualizarValidationSchema,
  lineaValidationSchema,
  pedidoCompletoValidationSchema,
  pedidoValidationSchema,
} from "../utils/pedidosValidationSchema.js";

const router = express.Router();

// Rutas sin parámetros: /pedidos
router.get("/", permitirRoles(...TODOS), checkSchema(consultaPedidosValidationSchema, ["query"]), pedidosController.consultar);
router.post("/", permitirRoles(...TODOS), checkSchema(pedidoValidationSchema, ["body"]), pedidosController.crear);

// Total de un pedido. Tiene más segmentos que /:id, así que no se confunde con él.
router.get("/:id/total", permitirRoles(...TODOS), checkSchema(idPedidoValidationSchema, ["params"]), pedidosController.consultarTotal);

// Comprobante (factura A) de un pedido: se emite con POST y se consulta con GET.
router.get("/:id/comprobante", permitirRoles(...TODOS), checkSchema(idPedidoValidationSchema, ["params"]), comprobantesController.consultar);
router.post("/:id/comprobante", permitirRoles(...GESTION), checkSchema(idPedidoValidationSchema, ["params"]), comprobantesController.emitir);

// Rutas con parámetro: /pedidos/:id
router.route("/:id")
  .get(permitirRoles(...TODOS), checkSchema(idPedidoValidationSchema, ["params"]), pedidosController.consultarDetalle)
  .put(
    permitirRoles(...TODOS),
    checkSchema(idPedidoValidationSchema, ["params"]),
    checkSchema(pedidoCompletoValidationSchema, ["body"]),
    pedidosController.actualizar
  )
  .patch(permitirRoles(...TODOS), checkSchema(idPedidoValidationSchema, ["params"]), pedidosController.actualizarParte)
  .delete(permitirRoles(...GESTION), checkSchema(idPedidoValidationSchema, ["params"]), pedidosController.eliminar);

// Detalle del pedido: sus líneas.
router.route("/:id/detalle")
  .get(permitirRoles(...TODOS), checkSchema(idPedidoValidationSchema, ["params"]), pedidosController.consultarLineas)
  .post(
    permitirRoles(...TODOS),
    checkSchema(idPedidoValidationSchema, ["params"]),
    checkSchema(lineaValidationSchema, ["body"]),
    pedidosController.ingresarLinea
  );

// Una línea puntual del detalle, identificada por el id del pedido y el id del producto.
router.route("/:id/detalle/:id_producto")
  .put(
    permitirRoles(...TODOS),
    checkSchema(idLineaValidationSchema, ["params"]),
    checkSchema(lineaActualizarValidationSchema, ["body"]),
    pedidosController.actualizarLinea
  )
  .delete(permitirRoles(...TODOS), checkSchema(idLineaValidationSchema, ["params"]), pedidosController.eliminarLinea);

export default router;