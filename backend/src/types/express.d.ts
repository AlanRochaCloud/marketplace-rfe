import type { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      /** Usuario autenticado (JWT). */
      authUser?: { id: string; role: UserRole; email: string };
    }
  }
}

export {};
