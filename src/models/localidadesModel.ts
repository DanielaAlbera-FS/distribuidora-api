// Model de provincias y localidades: consultas de solo lectura (los datos se cargan con database.sql / la migración).
import { prisma } from "../config/prisma.js";
import { MSG_LOCALIDAD_INEXISTENTE } from "../utils/localidadesValidationSchema.js";

class LocalidadesModel {
  // Todas las provincias, ordenadas por nombre.
  async obtenerProvincias() {
    return await prisma.provincia.findMany({ orderBy: { nombre: "asc" } });
  }

  // Todas las localidades con su provincia (JOIN), opcionalmente solo las de una provincia.
  async obtenerLocalidades(idProvincia?: number) {
    return await prisma.localidad.findMany({
      where: idProvincia !== undefined ? { id_provincia: idProvincia } : {},
      include: { provincia: true }, // trae también la provincia de cada localidad
      orderBy: [{ id_provincia: "asc" }, { nombre: "asc" }],
    });
  }

  // Indica si una localidad existe (los controllers lo usan antes de guardar un id_localidad).
  async existe(id: number) {
    const fila = await prisma.localidad.findUnique({ where: { id }, select: { id: true } });
    return fila !== null;
  }

  // Si llegó un id_localidad (no null ni vacío), comprueba que exista.
  // Devuelve el mensaje de error, o null si no hay nada que corregir (mismo estilo que pedidosModel.verificarActivos).
  async verificarLocalidad(idLocalidad: unknown): Promise<string | null> {
    if (idLocalidad === undefined || idLocalidad === null || idLocalidad === "") return null;
    return (await this.existe(Number(idLocalidad))) ? null : MSG_LOCALIDAD_INEXISTENTE;
  }
}

export default new LocalidadesModel();
