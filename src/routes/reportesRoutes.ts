// Router de reportes: asocia cada ruta con un método del controller.
import express from "express";
import reportesController from "../controllers/reportesController.js";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { GESTION } from "../utils/permisos.js";

const router = express.Router();

// Informe de compras por cliente: /reportes/compras-por-cliente
router.get("/compras-por-cliente", permitirRoles(...GESTION), reportesController.comprasPorCliente);

export default router;