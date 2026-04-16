import { Router } from 'express';
import { z } from 'zod';
import {
  searchListings,
  createListing,
  listMyListings,
  getListingById,
  listAllRfeListings,
  updateListingById,
  deleteListingById,
} from '../services/rfe.service.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { UserRole } from '@prisma/client';
import { HttpError } from '../utils/HttpError.js';

const router = Router();

/** Búsqueda con filtros (compatibilidad con clientes existentes). Debe ir antes de `/:id`. */
router.get('/search', async (req, res, next) => {
  try {
    const q = z
      .object({
        city: z.string().optional(),
        state: z.string().optional(),
        fraction: z.string().optional(),
      })
      .parse(req.query);
    const rows = await searchListings(q);
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

router.get(
  '/listings/mine',
  requireAuth,
  requireRole(UserRole.RFE, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      if (!req.authUser) return;
      const rows = await listMyListings(req.authUser.id);
      res.json({ items: rows });
    } catch (e) {
      next(e);
    }
  },
);

/** GET / — Listar todos los RFE publicados. */
router.get('/', async (req, res, next) => {
  try {
    const rows = await listAllRfeListings();
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

const createSchema = z.object({
  name: z.string().min(2),
  city: z.string().min(2),
  state: z.string().min(2),
  latitude: z.number(),
  longitude: z.number(),
  capacityTotalM3: z.number().optional(),
  capacityUsedPct: z.number().min(0).max(100).optional(),
  merchandiseNote: z.string().optional(),
  storageRateNote: z.string().optional(),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
});

/** POST / — Crear RFE (solo usuarios con rol RFE). */
router.post('/', requireAuth, requireRole(UserRole.RFE), async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const body = createSchema.parse(req.body);
    const row = await createListing(req.authUser.id, body);
    res.status(201).json(row);
  } catch (e) {
    next(e);
  }
});

/** GET /:id — Obtener un RFE por id (solo publicados). */
router.get('/:id', async (req, res, next) => {
  try {
    const row = await getListingById(req.params.id);
    if (!row) {
      throw new HttpError(404, 'RFE no encontrado');
    }
    res.json(row);
  } catch (e) {
    next(e);
  }
});

const updateSchema = createSchema.partial();

/** PUT /:id — Actualizar RFE (dueño RFE o administrador). */
router.put(
  '/:id',
  requireAuth,
  requireRole(UserRole.RFE, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      if (!req.authUser) return;
      const data = updateSchema.parse(req.body);
      const row = await updateListingById(req.authUser.id, req.authUser.role, req.params.id, data);
      res.json(row);
    } catch (e) {
      next(e);
    }
  },
);

/** DELETE /:id — Eliminar RFE (solo administrador). */
router.delete('/:id', requireAuth, requireRole(UserRole.ADMIN), async (req, res, next) => {
  try {
    await deleteListingById(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
