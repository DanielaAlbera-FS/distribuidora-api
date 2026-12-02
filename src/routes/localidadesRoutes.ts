// Router de provincias y localidades: asocia cada ruta con un método del controller.
import express from "express";
import { checkSchema } from "express-validator";
import localidadesController from "../controllers/localidadesController.js";
import { consultaLocalidadesValidationSchema } from "../utils/localidadesValidationSchema.js";
import { permitirRoles } from "../middlewares/autenticacion.js";
import { TODOS } from "../utils/permisos.js";

// /provincias
export const provinciasRouter = express.Router();
provinciasRouter.get("/", permitirRoles(...TODOS), localidadesController.consultarProvincias);

// /localidades
export const localidadesRouter = express.Router();
localidadesRouter.get("/", permitirRoles(...TODOS), checkSchema(consultaLocalidadesValidationSchema, ["query"]), localidadesController.consultarLocalidades);
