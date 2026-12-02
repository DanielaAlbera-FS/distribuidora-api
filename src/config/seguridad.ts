// Configuración de la capa de seguridad: secreto del token, duración y costo del encriptado.
import dotenv from "dotenv"; // lector del .env

dotenv.config(); // carga las variables del .env en process.env

// El secreto firma los tokens: quien lo conoce puede fabricar tokens válidos.
// Por eso vive en el .env (que no se sube a GitHub) y nunca en el código.
const secreto = process.env.JWT_SECRET;

// Si falta o es muy corto, la API no arranca: es mejor fallar al inicio que correr sin seguridad real.
if (!secreto || secreto.length < 32) {
  throw new Error("Falta JWT_SECRET en el archivo .env (debe tener al menos 32 caracteres)");
}

export const JWT_SECRET: string = secreto;

// Duración del token: 8 horas, una jornada laboral. Pasado ese tiempo hay que volver a iniciar sesión.
export const JWT_EXPIRA_EN = process.env.JWT_EXPIRA_EN ?? "8h";

// Costo de bcrypt: cuanto más alto, más lento es adivinar una clave por fuerza bruta (12 es un valor actual razonable).
export const BCRYPT_COSTO = 12;
