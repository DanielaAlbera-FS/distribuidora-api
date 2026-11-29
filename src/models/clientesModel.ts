// Model de clientes: maneja la persistencia y la baja lógica (activo: false)
import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";

// "Unchecked": permite indicar id_localidad directamente (en vez de conectar la relación).
export type DatosCliente = Prisma.ClienteUncheckedCreateInput;
export type DatosClienteActualizar = Prisma.ClienteUncheckedUpdateInput;

// Cada cliente se devuelve con su localidad y la provincia de esa localidad (JOIN).
const INCLUIR_LOCALIDAD = { localidad: { include: { provincia: true } } } as const;

class ClientesModel {
  // Obtener solo los clientes activos (o filtrados por nombre)
  async obtenerTodos(nombre?: string) {
    return await prisma.cliente.findMany({
      where: {
        activo: true, // Filtro por baja lógica
        ...(nombre ? { nombre: { contains: nombre } } : {}),
      },
      include: INCLUIR_LOCALIDAD,
      orderBy: { id: "asc" },
    });
  }

  // Obtener cliente activo por ID
  async obtenerPorId(id: number) {
    return await prisma.cliente.findFirst({
      where: { id, activo: true },
      include: INCLUIR_LOCALIDAD,
    });
  }

  // Crear cliente
  async crear(datos: DatosCliente) {
    return await prisma.cliente.create({
      data: datos,
    });
  }

  // Actualizar cliente
  async actualizar(id: number, datos: DatosCliente) {
    return await prisma.cliente.update({
      where: { id },
      data: datos,
      include: INCLUIR_LOCALIDAD,
    });
  }

  // Actualizar parte de un cliente
  async actualizarParte(id: number, datos: DatosClienteActualizar) {
    return await prisma.cliente.update({
      where: { id },
      data: datos,
      include: INCLUIR_LOCALIDAD,
    });
  }

  // Baja Lógica (Soft Delete): cambia el estado activo a false
  async eliminar(id: number) {
    return await prisma.cliente.update({
      where: { id },
      data: { activo: false },
    });
  }
}

export default new ClientesModel();