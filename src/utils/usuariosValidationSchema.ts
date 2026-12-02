// Esquemas de validación de usuarios (express-validator, igual que el resto de la API).
import type { ParamSchema, Schema } from "express-validator";
import { Rol } from "../generated/prisma/enums.js";

export const ROLES: string[] = Object.values(Rol); // ["ADMIN", "ADMINISTRATIVO", "VENDEDOR"]

export const MSG_ROL = `El rol debe ser uno de: ${ROLES.join(", ")}`;
export const MSG_PASSWORD =
  "La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número";

// Política de contraseñas: largo mínimo 8, máximo 72 (bcrypt solo usa los primeros 72 bytes), con letra y número.
export const esPasswordValida = (valor: unknown): boolean =>
  typeof valor === "string" &&
  valor.length >= 8 &&
  valor.length <= 72 &&
  /[A-Za-z]/.test(valor) &&
  /\d/.test(valor);

// Nombre de usuario: 3 a 50 caracteres, solo letras, números, punto, guion y guion bajo.
const campoNombreUsuario: ParamSchema = {
  in: ["body"],
  isString: { errorMessage: "El nombre de usuario es obligatorio y debe ser un texto", bail: true },
  trim: true,
  notEmpty: { errorMessage: "El nombre de usuario es obligatorio", bail: true },
  isLength: {
    options: { min: 3, max: 50 },
    errorMessage: "El nombre de usuario debe tener entre 3 y 50 caracteres",
    bail: true,
  },
  matches: {
    options: /^[A-Za-z0-9._-]+$/,
    errorMessage: "El nombre de usuario solo puede tener letras, números, punto, guion y guion bajo",
  },
};

export const idUsuarioValidationSchema: Schema = {
  id: {
    in: ["params"],
    isInt: {
      options: { min: 1, max: 2147483647 },
      errorMessage: "El ID debe ser un número entero positivo",
    },
  },
};

// Login: solo se pide texto no vacío. No se aplican las reglas de formato para no dar pistas sobre cómo son las claves.
export const loginValidationSchema: Schema = {
  nombre_usuario: {
    in: ["body"],
    isString: { errorMessage: "El nombre de usuario es obligatorio y debe ser un texto", bail: true },
    trim: true,
    notEmpty: { errorMessage: "El nombre de usuario es obligatorio", bail: true },
    isLength: { options: { max: 50 }, errorMessage: "El nombre de usuario no puede superar los 50 caracteres" },
  },
  password: {
    in: ["body"],
    isString: { errorMessage: "La contraseña es obligatoria y debe ser un texto", bail: true },
    notEmpty: { errorMessage: "La contraseña es obligatoria", bail: true },
    isLength: { options: { max: 72 }, errorMessage: "La contraseña no puede superar los 72 caracteres" },
  },
};

// Alta de usuario (solo ADMIN).
export const usuarioValidationSchema: Schema = {
  nombre_usuario: campoNombreUsuario,
  password: {
    in: ["body"],
    custom: { options: esPasswordValida, errorMessage: MSG_PASSWORD },
  },
  rol: {
    in: ["body"],
    isString: { errorMessage: MSG_ROL, bail: true },
    isIn: { options: [ROLES], errorMessage: MSG_ROL },
  },
  id_empleado: {
    in: ["body"],
    optional: { options: { values: "null" } }, // puede faltar o ser null (usuario sin empleado)
    isInt: {
      options: { min: 1, max: 2147483647 },
      errorMessage: "El empleado debe indicarse con un ID entero positivo (id_empleado)",
    },
  },
};

// Modificación parcial de un usuario (solo ADMIN): rol, activo y/o contraseña nueva.
export const usuarioActualizarValidationSchema: Schema = {
  rol: {
    in: ["body"],
    optional: true,
    isString: { errorMessage: MSG_ROL, bail: true },
    isIn: { options: [ROLES], errorMessage: MSG_ROL },
  },
  activo: {
    in: ["body"],
    optional: true,
    isBoolean: { options: { strict: true }, errorMessage: "El campo activo debe ser true o false" },
  },
  password: {
    in: ["body"],
    optional: true,
    custom: { options: esPasswordValida, errorMessage: MSG_PASSWORD },
  },
};

// Cambio de la propia contraseña (cualquier usuario con sesión).
export const cambiarPasswordValidationSchema: Schema = {
  password_actual: {
    in: ["body"],
    isString: { errorMessage: "La contraseña actual es obligatoria y debe ser un texto", bail: true },
    notEmpty: { errorMessage: "La contraseña actual es obligatoria", bail: true },
    isLength: { options: { max: 72 }, errorMessage: "La contraseña actual no puede superar los 72 caracteres" },
  },
  password_nueva: {
    in: ["body"],
    custom: { options: esPasswordValida, errorMessage: MSG_PASSWORD },
  },
};
