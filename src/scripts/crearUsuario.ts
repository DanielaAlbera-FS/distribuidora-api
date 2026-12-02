// Script para crear una cuenta desde la terminal (por ejemplo, el primer ADMIN de una base nueva).
// Uso:  npm run crear-usuario -- <nombre_usuario> <contraseña> <rol> [id_empleado]
// Ejemplo:  npm run crear-usuario -- admin Admin2026 ADMIN
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { BCRYPT_COSTO } from "../config/seguridad.js";
import { Rol } from "../generated/prisma/enums.js";
import { esPasswordValida, MSG_PASSWORD } from "../utils/usuariosValidationSchema.js";

const [nombre_usuario, password, rol, idEmpleado] = process.argv.slice(2); // argumentos pasados por la terminal

const roles: string[] = Object.values(Rol);

const terminar = async (mensaje: string, codigo: number) => {
  console.log(mensaje);
  await prisma.$disconnect(); // cierra la conexión para que el script pueda finalizar
  process.exit(codigo);
};

if (!nombre_usuario || !password || !rol) {
  await terminar("Uso: npm run crear-usuario -- <nombre_usuario> <contraseña> <rol> [id_empleado]", 1);
}
if (!roles.includes(rol as string)) {
  await terminar(`Rol inválido. Debe ser uno de: ${roles.join(", ")}`, 1);
}
if (!esPasswordValida(password)) {
  await terminar(MSG_PASSWORD, 1);
}

try {
  const creado = await prisma.usuario.create({
    data: {
      nombre_usuario: nombre_usuario as string,
      password_hash: await bcrypt.hash(password as string, BCRYPT_COSTO), // se guarda solo el hash
      rol: rol as Rol,
      id_empleado: idEmpleado ? Number(idEmpleado) : null,
    },
    select: { id: true, nombre_usuario: true, rol: true, id_empleado: true },
  });
  await terminar(`Usuario creado: ${JSON.stringify(creado)}`, 0);
} catch (error) {
  await terminar(`No se pudo crear el usuario (¿ya existe el nombre o el empleado ya tiene cuenta?): ${String(error)}`, 1);
}
