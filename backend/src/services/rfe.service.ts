import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { getRedis } from '../lib/redis.js';
import { HttpError } from '../utils/HttpError.js';

export type SearchParams = {
  city?: string;
  state?: string;
  /** Fracción para filtrado futuro (IMMEX / listas); MVP: búsqueda textual en notas */
  fraction?: string;
};

const CACHE_TTL_SEC = 300;

/** Búsqueda de RFE publicados; resultado cacheado en Redis unos minutos. */
export async function searchListings(params: SearchParams) {
  const redis = await getRedis();
  const cacheKey = `rfe:search:${params.city ?? ''}:${params.state ?? ''}:${params.fraction ?? ''}`;
  if (redis) {
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as unknown;
    }
  }

  const where = {
    published: true,
    ...(params.city
      ? { city: { contains: params.city, mode: 'insensitive' as const } }
      : {}),
    ...(params.state
      ? { state: { contains: params.state, mode: 'insensitive' as const } }
      : {}),
    ...(params.fraction
      ? {
          OR: [
            { merchandiseNote: { contains: params.fraction, mode: 'insensitive' as const } },
            { name: { contains: params.fraction, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const rows = await prisma.rfeListing.findMany({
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
    },
  });

  if (redis) {
    await redis.setEx(cacheKey, CACHE_TTL_SEC, JSON.stringify(rows));
  }

  return rows;
}

export async function createListing(
  ownerUserId: string,
  data: {
    name: string;
    city: string;
    state: string;
    latitude: number;
    longitude: number;
    capacityTotalM3?: number;
    capacityUsedPct?: number;
    merchandiseNote?: string;
    storageRateNote?: string;
    contactEmail: string;
    contactPhone?: string;
  },
) {
  return prisma.rfeListing.create({
    data: {
      ownerUserId,
      name: data.name,
      city: data.city,
      state: data.state,
      latitude: data.latitude,
      longitude: data.longitude,
      capacityTotalM3: data.capacityTotalM3,
      capacityUsedPct: data.capacityUsedPct ?? 0,
      merchandiseNote: data.merchandiseNote,
      storageRateNote: data.storageRateNote,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
    },
  });
}

export async function listMyListings(ownerUserId: string) {
  return prisma.rfeListing.findMany({
    where: { ownerUserId },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getListingById(id: string) {
  return prisma.rfeListing.findFirst({
    where: { id, published: true },
  });
}

/** Lista todos los RFE publicados (directorio). */
export async function listAllRfeListings() {
  return prisma.rfeListing.findMany({
    where: { published: true },
    orderBy: { name: 'asc' },
  });
}

export type RfeUpdateInput = {
  name?: string;
  city?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
  capacityTotalM3?: number | null;
  capacityUsedPct?: number;
  merchandiseNote?: string | null;
  storageRateNote?: string | null;
  contactEmail?: string;
  contactPhone?: string | null;
  published?: boolean;
};

/** Actualiza un listado: dueño RFE o administrador. */
export async function updateListingById(
  actorId: string,
  actorRole: UserRole,
  id: string,
  data: RfeUpdateInput,
) {
  const listing = await prisma.rfeListing.findUnique({ where: { id } });
  if (!listing) {
    throw new HttpError(404, 'RFE no encontrado');
  }
  const isOwner = listing.ownerUserId === actorId;
  const isAdmin = actorRole === UserRole.ADMIN;
  if (!isOwner && !isAdmin) {
    throw new HttpError(403, 'No autorizado a editar este RFE');
  }
  return prisma.rfeListing.update({
    where: { id },
    data,
  });
}

/** Elimina un listado (usar solo tras validar rol admin en la ruta). */
export async function deleteListingById(id: string) {
  const result = await prisma.rfeListing.deleteMany({ where: { id } });
  if (result.count === 0) {
    throw new HttpError(404, 'RFE no encontrado');
  }
}
