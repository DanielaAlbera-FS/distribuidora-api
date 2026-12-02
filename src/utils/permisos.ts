// Grupos de roles que se repiten en las rutas.
// Si cambia un permiso, se cambia acá y no en cada archivo de rutas.
import { Rol } from "../generated/prisma/enums.js";

// Solo el administrador (gestión de usuarios y de empleados).
export const SOLO_ADMIN: Rol[] = [Rol.ADMIN];

// Administración del negocio: el administrador y el personal administrativo (facturación, informes, proveedores).
export const GESTION: Rol[] = [Rol.ADMIN, Rol.ADMINISTRATIVO];

// Cualquier usuario con sesión iniciada (consultas y tareas de venta).
export const TODOS: Rol[] = [Rol.ADMIN, Rol.ADMINISTRATIVO, Rol.VENDEDOR];
