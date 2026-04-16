import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/HttpError.js';

export type BuscarDisponibilidadParams = {
  ciudad?: string;
  fraccion?: string;
};

/**
 * Búsqueda de disponibilidad por ciudad y/o fracción (texto en notas de mercancía / nombre).
 */
export async function buscarPorFraccionYCiudad(params: BuscarDisponibilidadParams) {
  const where = {
    published: true,
    ...(params.ciudad
      ? { city: { contains: params.ciudad, mode: 'insensitive' as const } }
      : {}),
    ...(params.fraccion
      ? {
          OR: [
            { merchandiseNote: { contains: params.fraccion, mode: 'insensitive' as const } },
            { name: { contains: params.fraccion, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  return prisma.rfeListing.findMany({
    where,
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      city: true,
      state: true,
      latitude: true,
      longitude: true,
      capacityTotalM3: true,
      capacityUsedPct: true,
      merchandiseNote: true,
      storageRateNote: true,
      contactEmail: true,
      contactPhone: true,
      updatedAt: true,
    },
  });
}

/** Resumen de disponibilidad para un RFE publicado. */
export async function obtenerDisponibilidadPorRfeId(rfeId: string) {
  const row = await prisma.rfeListing.findFirst({
    where: { id: rfeId, published: true },
  });
  if (!row) {
    throw new HttpError(404, 'RFE no encontrado o no publicado');
  }
  const ocupacion = row.capacityUsedPct;
  const disponiblePct = Math.max(0, Math.min(100, 100 - ocupacion));
  return {
    rfeId: row.id,
    nombre: row.name,
    ciudad: row.city,
    estado: row.state,
    capacidadTotalM3: row.capacityTotalM3,
    ocupacionPct: ocupacion,
    disponiblePct,
    notaMercancia: row.merchandiseNote,
    tarifaAlmacenaje: row.storageRateNote,
    actualizadoEn: row.updatedAt.toISOString(),
  };
}

export type ActualizarDisponibilidadInput = {
  rfeListingId: string;
  capacityUsedPct?: number;
  capacityTotalM3?: number | null;
  merchandiseNote?: string | null;
  storageRateNote?: string | null;
};

/**
 * Actualiza métricas de disponibilidad; solo el dueño del listado (rol RFE).
 */
export async function actualizarDisponibilidad(
  userId: string,
  userRole: UserRole,
  input: ActualizarDisponibilidadInput,
) {
  if (userRole !== UserRole.RFE) {
    throw new HttpError(403, 'Solo usuarios con rol RFE pueden actualizar disponibilidad');
  }
  const listing = await prisma.rfeListing.findUnique({ where: { id: input.rfeListingId } });
  if (!listing) {
    throw new HttpError(404, 'RFE no encontrado');
  }
  if (listing.ownerUserId !== userId) {
    throw new HttpError(403, 'No eres el dueño de este listado');
  }

  return prisma.rfeListing.update({
    where: { id: input.rfeListingId },
    data: {
      ...(input.capacityUsedPct !== undefined ? { capacityUsedPct: input.capacityUsedPct } : {}),
      ...(input.capacityTotalM3 !== undefined ? { capacityTotalM3: input.capacityTotalM3 } : {}),
      ...(input.merchandiseNote !== undefined ? { merchandiseNote: input.merchandiseNote } : {}),
      ...(input.storageRateNote !== undefined ? { storageRateNote: input.storageRateNote } : {}),
    },
  });
}
