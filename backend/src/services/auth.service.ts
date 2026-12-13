import { createHmac, timingSafeEqual } from 'node:crypto';
import { UserRole } from '@prisma/client';
import { env } from '../config/env.js';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';
import {
  createUser,
  verifyUserPassword,
  type CreateUserInput,
} from './user.service.js';

const publicUserSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

type AuthPayload = {
  sub: string;
  role: UserRole;
  iat: number;
  exp: number;
};

export type RegisterInput = Omit<CreateUserInput, 'role'>;

export async function login(email: string, password: string) {
  const user = await verifyUserPassword(email, password);
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  return {
    user,
    token: createAuthToken(user.id, user.role),
  };
}

export async function register(input: RegisterInput) {
  const user = await createUser({ ...input, role: UserRole.CUSTOMER });

  return {
    user,
    token: createAuthToken(user.id, user.role),
  };
}

export async function authenticateToken(token: string) {
  const payload = verifyAuthToken(token);
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: publicUserSelect,
  });

  if (!user) {
    throw new AppError('Authentication token is no longer valid.', 401);
  }

  return user;
}

function createAuthToken(userId: string, role: UserRole) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload: AuthPayload = {
    sub: userId,
    role,
    iat: issuedAt,
    exp: issuedAt + env.authTokenTtlSeconds,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    'base64url',
  );
  const signature = sign(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

function verifyAuthToken(token: string): AuthPayload {
  const [encodedPayload, signature, extraPart] = token.split('.');
  if (!encodedPayload || !signature || extraPart !== undefined) {
    throw invalidTokenError();
  }

  const providedSignature = decodeBase64Url(signature);
  const expectedSignature = Buffer.from(sign(encodedPayload), 'base64url');
  if (
    providedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(providedSignature, expectedSignature)
  ) {
    throw invalidTokenError();
  }

  let payload: unknown;
  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    );
  } catch {
    throw invalidTokenError();
  }

  if (!isAuthPayload(payload) || payload.exp <= Math.floor(Date.now() / 1000)) {
    throw invalidTokenError();
  }

  return payload;
}

function sign(value: string) {
  return createHmac('sha256', env.authTokenSecret)
    .update(value)
    .digest('base64url');
}

function decodeBase64Url(value: string) {
  try {
    return Buffer.from(value, 'base64url');
  } catch {
    throw invalidTokenError();
  }
}

function isAuthPayload(value: unknown): value is AuthPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const payload = value as Record<string, unknown>;
  return (
    typeof payload.sub === 'string' &&
    Object.values(UserRole).includes(payload.role as UserRole) &&
    typeof payload.iat === 'number' &&
    Number.isInteger(payload.iat) &&
    typeof payload.exp === 'number' &&
    Number.isInteger(payload.exp)
  );
}

function invalidTokenError() {
  return new AppError('Invalid or expired authentication token.', 401);
}
