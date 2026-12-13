import type { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: UserRole;
        createdAt: Date;
        updatedAt: Date;
      };
    }
  }
}

export {};
