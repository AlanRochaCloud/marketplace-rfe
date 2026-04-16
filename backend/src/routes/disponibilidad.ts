import { Router } from 'express';
import { z } from 'zod';
import {
  buscarPorFraccionYCiudad,
  obtenerDisponibilidadPorRfeId,
  actualizarDisponibilidad,
} from '../services/disponibilidad.service.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { UserRole } from '@prisma/client';

const router = Router();

const buscarQuerySchema = z.object({
  fraccion: z.string().optional(),
  ciudad: z.string().optional(),
});

/** GET /buscar — búsqueda por fracción y/o ciudad (query: ?fraccion=&ciudad=). */
router.get('/buscar', async (req, res, next) => {
  try {
    const q = buscarQuerySchema.parse(req.query);
    const items = await buscarPorFraccionYCiudad({
      fraccion: q.fraccion,
      ciudad: q.ciudad,
    });
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

/** GET /rfe/:rfeId — disponibilidad agregada de un RFE. Debe declararse antes de rutas genéricas. */
router.get('/rfe/:rfeId', async (req, res, next) => {
  try {
    const row = await obtenerDisponibilidadPorRfeId(req.params.rfeId);
    res.json(row);
  } catch (e) {
    next(e);
  }
});

const actualizarSchema = z.object({
  rfeListingId: z.string().min(1),
  capacityUsedPct: z.number().min(0).max(100).optional(),
  capacityTotalM3: z.number().nullable().optional(),
  merchandiseNote: z.string().nullable().optional(),
  storageRateNote: z.string().nullable().optional(),
});

/** POST / — actualizar disponibilidad (solo RFE autenticado y dueño del listado). */
router.post('/', requireAuth, requireRole(UserRole.RFE), async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const body = actualizarSchema.parse(req.body);
    const row = await actualizarDisponibilidad(req.authUser.id, req.authUser.role, body);
    res.json(row);
  } catch (e) {
    next(e);
  }
});

export default router;
