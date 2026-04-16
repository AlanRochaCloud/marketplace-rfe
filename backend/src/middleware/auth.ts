import type { RequestHandler } from 'express';
import type { UserRole } from '@prisma/client';
import { verifyToken } from '../utils/jwt.js';

/** Exige encabezado Authorization: Bearer <token> y adjunta authUser. */
export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Se requiere autenticación' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  try {
    const payload = verifyToken(token);
    req.authUser = { id: payload.sub, role: payload.role, email: payload.email };
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

/** Restringe acceso a uno o más roles. */
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, res, next) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Se requiere autenticación' });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'Permisos insuficientes' });
      return;
    }
    next();
  };
}
