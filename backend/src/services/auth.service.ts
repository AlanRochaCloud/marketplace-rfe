import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signToken, type JwtPayload } from '../utils/jwt.js';
import { HttpError } from '../utils/HttpError.js';

export async function registerUser(input: {
  email: string;
  password: string;
  role: UserRole;
}): Promise<{ token: string; user: { id: string; email: string; role: UserRole } }> {
  const exists = await prisma.user.findUnique({ where: { email: input.email } });
  if (exists) {
    throw new HttpError(400, 'El correo ya está registrado');
  }
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      role: input.role,
    },
  });
  const payload: JwtPayload = { sub: user.id, role: user.role, email: user.email };
  return {
    token: signToken(payload),
    user: { id: user.id, email: user.email, role: user.role },
  };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<{ token: string; user: { id: string; email: string; role: UserRole } }> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new HttpError(401, 'Credenciales inválidas');
  }
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    throw new HttpError(401, 'Credenciales inválidas');
  }
  const payload: JwtPayload = { sub: user.id, role: user.role, email: user.email };
  return {
    token: signToken(payload),
    user: { id: user.id, email: user.email, role: user.role },
  };
}
