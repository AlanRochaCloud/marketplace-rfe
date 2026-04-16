import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { parseAnexo24Xml } from '../services/anexo24.service.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

/**
 * Sube un XML y devuelve un resumen parseado (heurístico).
 * Producción: validar contra XSD del SAT y firmas.
 */
router.post('/parse', requireAuth, upload.single('file'), (req, res, next) => {
  try {
    if (!req.file?.buffer) {
      res.status(400).json({ error: 'Archivo XML requerido (campo file)' });
      return;
    }
    const xml = req.file.buffer.toString('utf-8');
    const result = parseAnexo24Xml(xml);
    res.json(result);
  } catch (e) {
    next(e);
  }
});

export default router;
