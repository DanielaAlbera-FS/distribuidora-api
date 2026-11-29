// Validaciones de provincias y localidades (express-validator). También exporta la regla del campo
// id_localidad, que reutilizan los recursos que tienen domicilio (clientes, proveedores y empleados).
import type { ParamSchema, Schema } from "express-validator";

const MAX_INT = 2147483647;

// Campo id_localidad del body: opcional (si no viene, o viene null, no se valida); si viene, un entero positivo.
// Que la localidad exista se comprueba después, en el controller, con localidadesModel.existe.
export const campoIdLocalidad: ParamSchema = {
  in: ["body"],
  optional: { options: { values: "null" } },
  isInt: {
    options: { min: 1, max: MAX_INT },
    errorMessage: "La localidad debe indicarse con un ID entero positivo (id_localidad)",
  },
};

// id_localidad ya presente en un PATCH: null (para quitar la localidad) o un entero positivo.
export const esIdLocalidadValido = (valor: unknown): boolean =>
  valor === null || (typeof valor === "number" && Number.isInteger(valor) && valor >= 1 && valor <= MAX_INT);

// Mensaje de error cuando el id_localidad no existe en la tabla localidades.
export const MSG_LOCALIDAD_INEXISTENTE = "La localidad indicada no existe";

// GET /localidades?id_provincia=15: filtro opcional por provincia.
export const consultaLocalidadesValidationSchema: Schema = {
  id_provincia: {
    in: ["query"],
    optional: true,
    isInt: {
      options: { min: 1, max: MAX_INT },
      errorMessage: "El parámetro id_provincia debe ser un número entero positivo",
    },
  },
};
