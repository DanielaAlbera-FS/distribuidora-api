// Limita los intentos de login para frenar a quien prueba claves una tras otra (fuerza bruta).
import rateLimit from "express-rate-limit";

export const limitarLogin = rateLimit({
  windowMs: 15 * 60 * 1000, // ventana de 15 minutos
  limit: 10, // máximo 10 intentos FALLIDOS por IP dentro de la ventana
  skipSuccessfulRequests: true, // los logins correctos no cuentan
  standardHeaders: true, // informa el límite en los encabezados estándar (RateLimit-*)
  legacyHeaders: false, // no usa los encabezados viejos X-RateLimit-*
  message: { error: "Demasiados intentos de inicio de sesión. Probá de nuevo en 15 minutos" },
});
