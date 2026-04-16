import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const pass = await bcrypt.hash('Demo1234!', 12);

  const importador = await prisma.user.upsert({
    where: { email: 'importador@demo.mx' },
    update: {},
    create: {
      email: 'importador@demo.mx',
      passwordHash: pass,
      role: UserRole.IMPORTADOR,
    },
  });

  const rfeUser = await prisma.user.upsert({
    where: { email: 'rfe@demo.mx' },
    update: {},
    create: {
      email: 'rfe@demo.mx',
      passwordHash: pass,
      role: UserRole.RFE,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@demo.mx' },
    update: {},
    create: {
      email: 'admin@demo.mx',
      passwordHash: pass,
      role: UserRole.ADMIN,
    },
  });

  await prisma.rfeListing.upsert({
    where: { id: 'seed-listing-monterrey' },
    update: {},
    create: {
      id: 'seed-listing-monterrey',
      ownerUserId: rfeUser.id,
      name: 'RFE Demo Monterrey',
      city: 'Monterrey',
      state: 'Nuevo León',
      latitude: 25.6866,
      longitude: -100.3161,
      capacityTotalM3: 5000,
      capacityUsedPct: 45,
      merchandiseNote: 'Electrónica, autopartes (validar fracción)',
      storageRateNote: 'Cotizar según volumen',
      contactEmail: 'rfe@demo.mx',
      contactPhone: '+528100000000',
    },
  });

  await prisma.rfeListing.upsert({
    where: { id: 'seed-listing-gdl' },
    update: {},
    create: {
      id: 'seed-listing-gdl',
      ownerUserId: rfeUser.id,
      name: 'RFE Demo Guadalajara',
      city: 'Guadalajara',
      state: 'Jalisco',
      latitude: 20.6597,
      longitude: -103.3496,
      capacityTotalM3: 8000,
      capacityUsedPct: 72,
      merchandiseNote: 'Textil sujeto a Anexo I — verificar vigencia',
      storageRateNote: 'Tarifa por tarima / mes',
      contactEmail: 'rfe@demo.mx',
      contactPhone: '+528100000001',
    },
  });

  // Contacto de ejemplo entre importador y listing Monterrey
  const contact = await prisma.contact.upsert({
    where: { id: 'seed-contact-1' },
    update: {},
    create: {
      id: 'seed-contact-1',
      importerUserId: importador.id,
      rfeListingId: 'seed-listing-monterrey',
      message: 'Solicitud demo: espacio para 200 m3, fracción 8542.',
      status: 'ABIERTO',
    },
  });

  await prisma.commission.upsert({
    where: { id: 'seed-commission-1' },
    update: {},
    create: {
      id: 'seed-commission-1',
      contactId: contact.id,
      amount: 1500,
      currency: 'MXN',
      notes: 'Comisión manual de prueba',
      status: 'REGISTRADA',
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
