import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/HttpError.js';

export async function createContact(importerUserId: string, rfeListingId: string, message: string) {
  const listing = await prisma.rfeListing.findFirst({
    where: { id: rfeListingId, published: true },
  });
  if (!listing) {
    throw new HttpError(404, 'RFE no encontrado o no publicado');
  }
  return prisma.contact.create({
    data: {
      importerUserId,
      rfeListingId,
      message,
    },
  });
}

export async function listContactsForImporter(importerUserId: string) {
  return prisma.contact.findMany({
    where: { importerUserId },
    include: { rfeListing: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function listContactsForRfeOwner(ownerUserId: string) {
  const listings = await prisma.rfeListing.findMany({
    where: { ownerUserId },
    select: { id: true },
  });
  const ids = listings.map((l) => l.id);
  return prisma.contact.findMany({
    where: { rfeListingId: { in: ids } },
    include: { importer: { select: { id: true, email: true } }, rfeListing: true },
    orderBy: { createdAt: 'desc' },
  });
}

/** Importador: sus solicitudes; RFE: bandeja; admin: todos. */
export async function listMisContactos(userId: string, role: UserRole) {
  if (role === UserRole.ADMIN) {
    return prisma.contact.findMany({
      include: {
        rfeListing: true,
        importer: { select: { id: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  if (role === UserRole.RFE) {
    return listContactsForRfeOwner(userId);
  }
  return listContactsForImporter(userId);
}

/** Actualiza estado del contacto (importador dueño, RFE del listado o admin). */
export async function updateContactStatus(
  contactId: string,
  actorId: string,
  actorRole: UserRole,
  nuevoEstado: string,
) {
  const contact = await prisma.contact.findUnique({
    where: { id: contactId },
    include: { rfeListing: true },
  });
  if (!contact) {
    throw new HttpError(404, 'Contacto no encontrado');
  }
  const esImportador = contact.importerUserId === actorId;
  const esRfeDueno = contact.rfeListing.ownerUserId === actorId;
  const esAdmin = actorRole === UserRole.ADMIN;
  if (!esImportador && !esRfeDueno && !esAdmin) {
    throw new HttpError(403, 'No autorizado a cambiar el estado de este contacto');
  }
  return prisma.contact.update({
    where: { id: contactId },
    data: { status: nuevoEstado },
  });
}
