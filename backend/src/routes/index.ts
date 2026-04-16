import { Router } from 'express';
import authRoutes from './auth.js';
import rfeRoutes from './rfe.js';
import disponibilidadRoutes from './disponibilidad.js';
import contactosRoutes from './contactos.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/rfe', rfeRoutes);
router.use('/disponibilidad', disponibilidadRoutes);
/** Contactos bajo `/api/contacts` (p. ej. `mis-contactos`) */
router.use('/contacts', contactosRoutes);

export default router;
