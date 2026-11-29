// Controller de provincias y localidades: consultas de solo lectura.
import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import localidadesModel from "../models/localidadesModel.js";

class LocalidadesController {
  // GET /provincias
  async consultarProvincias(req: Request, res: Response, next: NextFunction) {
    try {
      const provincias = await localidadesModel.obtenerProvincias();
      res.status(200).json({ total: provincias.length, provincias });
    } catch (error) {
      next(error);
    }
  }

  // GET /localidades?id_provincia=15
  async consultarLocalidades(req: Request, res: Response, next: NextFunction) {
    try {
      const resultado = validationResult(req);
      if (!resultado.isEmpty()) {
        const errores = resultado.array();
        return res.status(400).json({ error: String(errores[0]?.msg), errores });
      }

      const idProvincia = req.query.id_provincia === undefined ? undefined : Number(req.query.id_provincia);
      const localidades = await localidadesModel.obtenerLocalidades(idProvincia);
      res.status(200).json({ total: localidades.length, localidades });
    } catch (error) {
      next(error);
    }
  }
}

export default new LocalidadesController();
