// Model de usuarios: acceso a la tabla usuarios. El hash de la contraseña solo sale por buscarPorNombre/buscarPorId.
import { prisma } from "../config/prisma.js";
import type { Rol } from "../generated/prisma/enums.js";

// Campos que se pueden mostrar al cliente de la API: NUNCA incluye password_hash.
const CAMPOS_PUBLICOS = {
  id: true,
  nombre_usuario: true,
  rol: true,
  id_empleado: true,
  activo: true,
  fecha_alta: true,
} as const;

export interface DatosUsuarioNuevo {
  nombre_usuario: string;
  password_hash: string;
  rol: Rol;
  id_empleado?: number | null;
}

export interface DatosUsuarioActualizar {
  rol?: Rol;
  activo?: boolean;
  password_hash?: string;
}

class UsuariosModel {
  // Para el login: trae el usuario con su hash para poder comparar la contraseña.
  async buscarPorNombre(nombre_usuario: string) {
    return await prisma.usuario.findUnique({ where: { nombre_usuario } });
  }

  // Para verificar el token y para cambiar la contraseña.
  async buscarPorId(id: number) {
    return await prisma.usuario.findUnique({ where: { id } });
  }

  // Versión sin hash, lista para responder al cliente.
  async obtenerPublicoPorId(id: number) {
    return await prisma.usuario.findUnique({ where: { id }, select: CAMPOS_PUBLICOS });
  }

  async obtenerTodos() {
    return await prisma.usuario.findMany({ select: CAMPOS_PUBLICOS, orderBy: { id: "asc" } });
  }

  async crear(datos: DatosUsuarioNuevo) {
    return await prisma.usuario.create({
      data: {
        nombre_usuario: datos.nombre_usuario,
        password_hash: datos.password_hash,
        rol: datos.rol,
        id_empleado: datos.id_empleado ?? null,
      },
      select: CAMPOS_PUBLICOS,
    });
  }

  async actualizar(id: number, datos: DatosUsuarioActualizar) {
    return await prisma.usuario.update({ where: { id }, data: datos, select: CAMPOS_PUBLICOS });
  }
}

export default new UsuariosModel();
