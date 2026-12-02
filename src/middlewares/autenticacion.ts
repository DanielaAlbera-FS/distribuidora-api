// Middlewares de seguridad: verificarToken (¿quién sos?) y permitirRoles (¿podés hacer esto?).
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/seguridad.js";
import usuariosModel from "../models/usuariosModel.js";
import type { Rol } from "../generated/prisma/enums.js";

// Datos del usuario que hace la petición. Se cargan en req.usuario si el token es válido.
export interface UsuarioAutenticado {
  id: number;
  nombre_usuario: string;
  rol: Rol;
  id_empleado: number | null;
}

// Le agregamos la propiedad "usuario" al tipo Request de Express para poder usar req.usuario con tipos.
declare global {
  namespace Express {
    interface Request {
      usuario?: UsuarioAutenticado;
    }
  }
}

// 401 = "no estás identificado". El mensaje es genérico a propósito: no revela por qué falló el token.
const noAutenticado = (res: Response, mensaje = "Token ausente o inválido") =>
  res.status(401).json({ error: mensaje });

// Verifica el token del encabezado "Authorization: Bearer <token>" y deja el usuario en req.usuario.
export const verificarToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const encabezado = req.headers.authorization; // ej: "Bearer eyJhbGciOi..."
    if (!encabezado || !encabezado.startsWith("Bearer ")) {
      return noAutenticado(res); // no mandó token
    }
    const token = encabezado.slice("Bearer ".length).trim(); // se queda solo con el token

    let datos: jwt.JwtPayload;
    try {
      // Comprueba la firma y la fecha de vencimiento. Solo se acepta el algoritmo HS256 que usamos al firmar.
      const decodificado = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
      if (typeof decodificado === "string") return noAutenticado(res);
      datos = decodificado;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        return noAutenticado(res, "La sesión expiró, volvé a iniciar sesión");
      }
      return noAutenticado(res); // firma incorrecta, token alterado o mal formado
    }

    // El token solo identifica (sub = id del usuario). El rol y si sigue activo se leen de la base en cada pedido:
    // así, si a alguien le cambian el rol o lo dan de baja, el cambio vale de inmediato y no cuando venza el token.
    const usuario = await usuariosModel.buscarPorId(Number(datos.sub));
    if (!usuario || !usuario.activo) {
      return noAutenticado(res);
    }

    req.usuario = {
      id: usuario.id,
      nombre_usuario: usuario.nombre_usuario,
      rol: usuario.rol,
      id_empleado: usuario.id_empleado,
    };
    next(); // todo bien: sigue hacia el controller
  } catch (error) {
    next(error); // falla inesperada (por ejemplo, la base caída): la atiende el manejador global
  }
};

// Deja pasar solo a los roles indicados. Va DESPUÉS de verificarToken.
export const permitirRoles = (...roles: Rol[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return noAutenticado(res); // por seguridad: si por error se usó sin verificarToken, se rechaza
    }
    if (!roles.includes(req.usuario.rol)) {
      // 403 = "sé quién sos, pero tu rol no tiene permiso para esto".
      return res.status(403).json({ error: "No tenés permiso para realizar esta acción" });
    }
    next();
  };
};
