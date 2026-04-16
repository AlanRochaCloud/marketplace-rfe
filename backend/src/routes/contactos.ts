import { Router } from 'express';
import { z } from 'zod';
import {
  createContact,
  listMisContactos,
  updateContactStatus,
} from '../services/contact.service.js';
import { createCommission } from '../services/commission.service.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { UserRole } from '@prisma/client';

const router = Router();

const createSchema = z.object({
  rfeListingId: z.string().min(1),
  message: z.string().min(5),
});

/** POST / — Crear contacto entre importador y RFE. */
router.post('/', requireAuth, requireRole(UserRole.IMPORTADOR, UserRole.ADMIN), async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const body = createSchema.parse(req.body);
    const row = await createContact(req.authUser.id, body.rfeListingId, body.message);
    res.status(201).json(row);
  } catch (e) {
    next(e);
  }
});

/** GET /mis-contactos — Ver contactos según rol (importador / bandeja RFE / admin). */
router.get('/mis-contactos', requireAuth, async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const rows = await listMisContactos(req.authUser.id, req.authUser.role);
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

const estadoSchema = z.object({
  estado: z.string().min(1),
});

/** PUT /:id/estado — Cambiar estado del contacto. */
router.put('/:id/estado', requireAuth, async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const body = estadoSchema.parse(req.body);
    const row = await updateContactStatus(
      req.params.id,
      req.authUser.id,
      req.authUser.role,
      body.estado,
    );
    res.json(row);
  } catch (e) {
    next(e);
  }
});

const comisionSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().optional(),
  notes: z.string().optional(),
});

/** POST /:id/comision — Registrar comisión asociada al contacto :id. */
router.post('/:id/comision', requireAuth, async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const body = comisionSchema.parse(req.body);
    const row = await createCommission(req.authUser, {
      contactId: req.params.id,
      amount: body.amount,
      currency: body.currency,
      notes: body.notes,
    });
    res.status(201).json(row);
  } catch (e) {
    next(e);
  }
});

export default router;
