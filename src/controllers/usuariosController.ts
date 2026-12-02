// Controller de usuarios: login, perfil propio, cambio de contraseña y administración de cuentas.
import type { Request, Response, NextFunction } from "express";
import { validationResult, matchedData } from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRA_EN, BCRYPT_COSTO } from "../config/seguridad.js";
import usuariosModel from "../models/usuariosModel.js";
import type { DatosUsuarioActualizar } from "../models/usuariosModel.js";
import type { Rol } from "../generated/prisma/enums.js";

// Hash de una clave que nadie conoce. Se usa cuando el usuario no existe, para que el login tarde lo mismo
// que cuando existe: si no, midiendo el tiempo de respuesta se podría averiguar qué usuarios existen.
const HASH_FALSO = bcrypt.hashSync("clave-que-nunca-coincide-con-nadie", BCRYPT_COSTO);

const MSG_CREDENCIALES = "Credenciales inválidas"; // mismo mensaje para usuario inexistente, clave mala o usuario de baja

// Revisa lo que dejó el checkSchema de la ruta. Devuelve el cuerpo de la respuesta 400 o null si todo está bien.
const errorDeValidacion = (req: Request) => {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) return null;
  const errores = resultado.array();
  return { error: String(errores[0]?.msg), errores };
};

class UsuariosController {
  // POST /usuarios/login  (PÚBLICA)
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const errorVal = errorDeValidacion(req);
      if (errorVal) return res.status(400).json(errorVal);

      const { nombre_usuario, password } = matchedData(req, { locations: ["body"] }) as {
        nombre_usuario: string;
        password: string;
      };

      const usuario = await usuariosModel.buscarPorNombre(nombre_usuario);
      // Siempre se compara contra algún hash (el real o el falso) para que el tiempo no delate si el usuario existe.
      const claveCorrecta = await bcrypt.compare(password, usuario ? usuario.password_hash : HASH_FALSO);

      if (!usuario || !usuario.activo || !claveCorrecta) {
        return res.status(401).json({ error: MSG_CREDENCIALES });
      }

      // El token lleva solo el id del usuario (sub). Está firmado con el secreto y vence a las 8 horas.
      const opcionesToken = { algorithm: "HS256", expiresIn: JWT_EXPIRA_EN } as jwt.SignOptions;
      const token = jwt.sign({ sub: String(usuario.id) }, JWT_SECRET, opcionesToken);

      return res.status(200).json({
        token,
        tipo: "Bearer",
        expira_en: JWT_EXPIRA_EN,
        usuario: {
          id: usuario.id,
          nombre_usuario: usuario.nombre_usuario,
          rol: usuario.rol,
          id_empleado: usuario.id_empleado,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /usuarios/me  (cualquier usuario con sesión): devuelve quién es el que hace la petición.
  async perfil(req: Request, res: Response, next: NextFunction) {
    try {
      const usuario = await usuariosModel.obtenerPublicoPorId(req.usuario!.id);
      return res.status(200).json(usuario);
    } catch (error) {
      next(error);
    }
  }

  // PATCH /usuarios/me/password  (cualquier usuario con sesión): cambia su propia contraseña.
  async cambiarPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const errorVal = errorDeValidacion(req);
      if (errorVal) return res.status(400).json(errorVal);

      const { password_actual, password_nueva } = matchedData(req, { locations: ["body"] }) as {
        password_actual: string;
        password_nueva: string;
      };

      const usuario = await usuariosModel.buscarPorId(req.usuario!.id);
      if (!usuario || !(await bcrypt.compare(password_actual, usuario.password_hash))) {
        return res.status(400).json({ error: "La contraseña actual es incorrecta" });
      }
      if (password_actual === password_nueva) {
        return res.status(400).json({ error: "La contraseña nueva debe ser distinta de la actual" });
      }

      const password_hash = await bcrypt.hash(password_nueva, BCRYPT_COSTO);
      await usuariosModel.actualizar(usuario.id, { password_hash });
      return res.status(200).json({ mensaje: "Contraseña actualizada" });
    } catch (error) {
      next(error);
    }
  }

  // GET /usuarios  (solo ADMIN)
  async consultar(req: Request, res: Response, next: NextFunction) {
    try {
      const usuarios = await usuariosModel.obtenerTodos();
      return res.status(200).json({ total: usuarios.length, usuarios });
    } catch (error) {
      next(error);
    }
  }

  // POST /usuarios  (solo ADMIN)
  async crear(req: Request, res: Response, next: NextFunction) {
    try {
      const errorVal = errorDeValidacion(req);
      if (errorVal) return res.status(400).json(errorVal);

      const datos = matchedData(req, { locations: ["body"] }) as {
        nombre_usuario: string;
        password: string;
        rol: Rol;
        id_empleado?: number | string | null;
      };

      const password_hash = await bcrypt.hash(datos.password, BCRYPT_COSTO); // se guarda solo el hash
      const creado = await usuariosModel.crear({
        nombre_usuario: datos.nombre_usuario,
        password_hash,
        rol: datos.rol,
        id_empleado:
          datos.id_empleado === undefined || datos.id_empleado === null ? null : Number(datos.id_empleado),
      });
      return res.status(201).json(creado);
    } catch (error) {
      next(error); // usuario repetido o empleado inexistente/ya asignado: lo traduce el manejador global (400)
    }
  }

  // PATCH /usuarios/:id  (solo ADMIN): cambia rol, activo y/o contraseña.
  async actualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const errorVal = errorDeValidacion(req);
      if (errorVal) return res.status(400).json(errorVal);

      const id = Number(req.params.id);
      const datos = matchedData(req, { locations: ["body"] }) as {
        rol?: Rol;
        activo?: boolean;
        password?: string;
      };

      if (datos.rol === undefined && datos.activo === undefined && datos.password === undefined) {
        return res.status(400).json({ error: "Indicá al menos uno de estos campos: rol, activo, password" });
      }

      // Protección contra el bloqueo: un administrador no puede quitarse su propio rol ni darse de baja.
      if (id === req.usuario!.id && (datos.activo === false || (datos.rol !== undefined && datos.rol !== "ADMIN"))) {
        return res.status(400).json({ error: "No podés quitarte el rol de administrador ni darte de baja a vos mismo" });
      }

      const existente = await usuariosModel.buscarPorId(id);
      if (!existente) return res.status(404).json({ error: "El usuario solicitado no existe" });

      const cambios: DatosUsuarioActualizar = {};
      if (datos.rol !== undefined) cambios.rol = datos.rol;
      if (datos.activo !== undefined) cambios.activo = datos.activo;
      if (datos.password !== undefined) cambios.password_hash = await bcrypt.hash(datos.password, BCRYPT_COSTO);

      const actualizado = await usuariosModel.actualizar(id, cambios);
      return res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /usuarios/:id  (solo ADMIN): baja lógica, como el resto de la API (activo = false).
  async eliminar(req: Request, res: Response, next: NextFunction) {
    try {
      const errorVal = errorDeValidacion(req);
      if (errorVal) return res.status(400).json(errorVal);

      const id = Number(req.params.id);
      if (id === req.usuario!.id) {
        return res.status(400).json({ error: "No podés quitarte el rol de administrador ni darte de baja a vos mismo" });
      }

      const existente = await usuariosModel.buscarPorId(id);
      if (!existente || !existente.activo) {
        return res.status(404).json({ error: "El usuario solicitado no existe" });
      }

      await usuariosModel.actualizar(id, { activo: false });
      return res.status(200).json({ mensaje: "Usuario dado de baja" });
    } catch (error) {
      next(error);
    }
  }
}

export default new UsuariosController();
