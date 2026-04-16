import { Router } from 'express';
import { z } from 'zod';
import { createCommission, listCommissionsForUser } from '../services/commission.service.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const createSchema = z.object({
  contactId: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().optional(),
  notes: z.string().optional(),
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const body = createSchema.parse(req.body);
    const row = await createCommission(req.authUser, body);
    res.status(201).json(row);
  } catch (e) {
    next(e);
  }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    if (!req.authUser) return;
    const rows = await listCommissionsForUser(req.authUser);
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

export default router;
