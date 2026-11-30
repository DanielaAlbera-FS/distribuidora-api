import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";

// Datos que el controller le pasa al model: incluyen id_localidad (opcional).
// "Unchecked": permite indicar id_localidad directamente (en vez de conectar la relación).
// fecha_alta se quita del tipo a propósito: nunca llega desde la API, la pone la base al crear.
export type DatosProveedor = Omit<Prisma.ProveedorUncheckedCreateInput, "fecha_alta" | "activo" | "productos">;
export type DatosProveedorActualizar = Omit<Prisma.ProveedorUncheckedUpdateInput, "fecha_alta" | "activo" | "productos">;

// Cada proveedor se devuelve con su localidad y la provincia de esa localidad (JOIN).
const INCLUIR_LOCALIDAD = { localidad: { include: { provincia: true } } } as const;

class ProveedoresModel {
  async obtenerTodos() {
    return await prisma.proveedor.findMany({
      where: { activo: true }, // Solo proveedores activos
      include: INCLUIR_LOCALIDAD,
      orderBy: { id: "asc" },
    });
  }

  async obtenerPorId(id: number) {
    return await prisma.proveedor.findFirst({
      where: { id, activo: true },
      include: INCLUIR_LOCALIDAD,
    });
  }

  async crear(datos: DatosProveedor) {
    return await prisma.proveedor.create({ data: datos });
  }

  async actualizar(id: number, datos: DatosProveedor) {
    return await prisma.proveedor.update({ where: { id }, data: datos, include: INCLUIR_LOCALIDAD });
  }

  async actualizarParte(id: number, datos: DatosProveedorActualizar) {
    return await prisma.proveedor.update({ where: { id }, data: datos, include: INCLUIR_LOCALIDAD });
  }

  // Baja Lógica: cambia el campo activo a false
  async eliminar(id: number) {
    return await prisma.proveedor.update({
      where: { id },
      data: { activo: false },
    });
  }
}

export default new ProveedoresModel();