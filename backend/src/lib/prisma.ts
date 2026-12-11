import { PrismaClient } from '@prisma/client';

// Keep one Prisma client instance for the backend process.
export const prisma = new PrismaClient();
