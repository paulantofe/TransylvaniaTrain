import { Prisma } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';

export type PassengerFilters = {
  name?: string;
  email?: string;
};

export type CreatePassengerInput = {
  firstName: string;
  lastName: string;
  email: string;
};

export type UpdatePassengerInput = Partial<CreatePassengerInput>;

export function listPassengers(filters: PassengerFilters = {}) {
  const where: Prisma.PassengerWhereInput = {};

  if (filters.name) {
    where.OR = [
      { firstName: { contains: filters.name, mode: 'insensitive' } },
      { lastName: { contains: filters.name, mode: 'insensitive' } },
    ];
  }

  if (filters.email) {
    where.email = { contains: filters.email, mode: 'insensitive' };
  }

  return prisma.passenger.findMany({
    where,
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  });
}

export async function getPassengerById(id: string) {
  const passenger = await prisma.passenger.findUnique({ where: { id } });

  if (!passenger) {
    throw new AppError('Passenger not found.', 404);
  }

  return passenger;
}

export function createPassenger(input: CreatePassengerInput) {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const email = input.email.trim().toLowerCase();
  validatePassenger(firstName, lastName, email);

  return prisma.passenger.create({
    data: { firstName, lastName, email },
  });
}

export async function updatePassenger(id: string, input: UpdatePassengerInput) {
  const data: Prisma.PassengerUpdateInput = {};

  if (input.firstName !== undefined) {
    const firstName = input.firstName.trim();
    if (!firstName) {
      throw new AppError('First name cannot be empty.', 400);
    }
    data.firstName = firstName;
  }
  if (input.lastName !== undefined) {
    const lastName = input.lastName.trim();
    if (!lastName) {
      throw new AppError('Last name cannot be empty.', 400);
    }
    data.lastName = lastName;
  }
  if (input.email !== undefined) {
    const email = input.email.trim().toLowerCase();
    if (!email) {
      throw new AppError('Email cannot be empty.', 400);
    }
    data.email = email;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError('At least one passenger field must be provided.', 400);
  }

  try {
    return await prisma.passenger.update({ where: { id }, data });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError('Passenger not found.', 404);
    }

    throw error;
  }
}

export async function deletePassenger(id: string) {
  try {
    return await prisma.passenger.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new AppError('Passenger not found.', 404);
      }
      if (error.code === 'P2003') {
        throw new AppError(
          'Passengers linked to reservations cannot be deleted.',
          409,
        );
      }
    }

    throw error;
  }
}

function validatePassenger(firstName: string, lastName: string, email: string) {
  if (!firstName || !lastName || !email) {
    throw new AppError(
      'First name, last name, and email must be provided.',
      400,
    );
  }
}
