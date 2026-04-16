import { prisma } from '../lib/prisma.js';
import { Prisma } from '@prisma/client';
import { HttpError } from '../utils/HttpError.js';

export async function createCommission(
  actor: { id: string; role: string },
  input: { contactId: string; amount: number; currency?: string; notes?: string },
) {
  const contact = await prisma.contact.findUnique({
    where: { id: input.contactId },
    include: { rfeListing: true },
  });
  if (!contact) {
    throw new HttpError(404, 'Contacto no encontrado');
  }
  const isAdmin = actor.role === 'ADMIN';
  const isRfeOwner = contact.rfeListing.ownerUserId === actor.id;
  if (!isAdmin && !isRfeOwner) {
    throw new HttpError(403, 'Solo el RFE dueño del listado o un admin puede registrar comisión');
  }

  return prisma.commission.create({
    data: {
      contactId: input.contactId,
      amount: new Prisma.Decimal(input.amount),
      currency: input.currency ?? 'MXN',
      notes: input.notes,
    },
  });
}

export async function listCommissionsForUser(actor: { id: string; role: string }) {
  if (actor.role === 'ADMIN') {
    return prisma.commission.findMany({
      include: { contact: { include: { rfeListing: true, importer: { select: { email: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }
  if (actor.role === 'RFE') {
    const listings = await prisma.rfeListing.findMany({
      where: { ownerUserId: actor.id },
      select: { id: true },
    });
    const listingIds = listings.map((l) => l.id);
    const contacts = await prisma.contact.findMany({
      where: { rfeListingId: { in: listingIds } },
      select: { id: true },
    });
    const contactIds = contacts.map((c) => c.id);
    return prisma.commission.findMany({
      where: { contactId: { in: contactIds } },
      include: { contact: { include: { rfeListing: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
  // Importador: comisiones ligadas a sus contactos
  const contacts = await prisma.contact.findMany({
    where: { importerUserId: actor.id },
    select: { id: true },
  });
  return prisma.commission.findMany({
    where: { contactId: { in: contacts.map((c) => c.id) } },
    include: { contact: { include: { rfeListing: true } } },
    orderBy: { createdAt: 'desc' },
  });
}
