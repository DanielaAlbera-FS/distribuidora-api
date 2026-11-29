// Router de provincias y localidades: asocia cada ruta con un método del controller.
import express from "express";
import { checkSchema } from "express-validator";
import localidadesController from "../controllers/localidadesController.js";
import { consultaLocalidadesValidationSchema } from "../utils/localidadesValidationSchema.js";

// /provincias
export const provinciasRouter = express.Router();
provinciasRouter.get("/", localidadesController.consultarProvincias);

// /localidades
export const localidadesRouter = express.Router();
localidadesRouter.get("/", checkSchema(consultaLocalidadesValidationSchema, ["query"]), localidadesController.consultarLocalidades);
