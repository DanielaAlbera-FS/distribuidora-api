// Carga las variables del archivo .env antes que cualquier otra cosa.
import "dotenv/config";
import express from "express";
import morgan from "morgan";
import cors from "cors";

// Rutas
import productosRoutes from "./routes/productosRoutes.js";
import proveedoresRoutes from "./routes/proveedoresRoutes.js";
import clientesRoutes from "./routes/clientesRoutes.js";
import empleadosRoutes from "./routes/empleadosRoutes.js";
import companiasEnvioRoutes from "./routes/companiasEnvioRoutes.js";
import pedidosRoutes from "./routes/pedidosRoutes.js";
import reportesRoutes from "./routes/reportesRoutes.js";
import usuariosRoutes from "./routes/usuariosRoutes.js";
import { provinciasRouter, localidadesRouter } from "./routes/localidadesRoutes.js";

// Seguridad
import { verificarToken } from "./middlewares/autenticacion.js";

// Middlewares de error
import { rutaNoEncontrada, manejadorErrores } from "./middlewares/manejadorErrores.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

// Middlewares generales: log de peticiones, CORS y lectura de JSON en el body.
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());

// RUTAS PÚBLICAS (no piden token). Son las únicas de toda la API:
//   GET  /                  ruta de prueba, no devuelve datos del negocio
//   POST /usuarios/login    iniciar sesión (el resto de /usuarios exige token, lo controla su router)
app.get("/", (req, res) => {
  res.send("Hola Mundo");
});
app.use("/usuarios", usuariosRoutes);

// A PARTIR DE ACÁ TODO ES PRIVADO: hay que mandar un token válido.
// Lo ponemos una sola vez, antes de los recursos, para que ninguna ruta nueva quede abierta por olvido.
app.use(verificarToken);

// Recursos de la API (cada ruta define además qué roles pueden usarla).
app.use("/productos", productosRoutes);
app.use("/proveedores", proveedoresRoutes);
app.use("/clientes", clientesRoutes);
app.use("/empleados", empleadosRoutes);
app.use("/companias_envio", companiasEnvioRoutes);
app.use("/pedidos", pedidosRoutes);
app.use("/reportes", reportesRoutes);
app.use("/provincias", provinciasRouter);
app.use("/localidades", localidadesRouter);



// El orden importa: primero las rutas inexistentes y, al final, el manejador global de errores.
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});