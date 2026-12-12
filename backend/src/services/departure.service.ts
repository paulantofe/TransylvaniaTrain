import { DepartureStatus, Prisma } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';

export type DepartureFilters = {
  trainId?: string;
  status?: DepartureStatus;
  from?: Date;
  to?: Date;
};

export type CreateDepartureInput = {
  trainId: string;
  departureTime: Date;
  arrivalTime: Date;
};

export type UpdateDepartureInput = {
  departureTime?: Date;
  arrivalTime?: Date;
  status?: DepartureStatus;
};

const departureDetails = {
  train: {
    select: {
      id: true,
      name: true,
      status: true,
    },
  },
};

export async function listDepartures(filters: DepartureFilters = {}) {
  const where: Prisma.DepartureWhereInput = {};

  if (filters.trainId) {
    where.trainId = filters.trainId;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.from || filters.to) {
    where.departureTime = {
      ...(filters.from ? { gte: filters.from } : {}),
      ...(filters.to ? { lte: filters.to } : {}),
    };
  }

  return prisma.departure.findMany({
    where,
    include: departureDetails,
    orderBy: { departureTime: 'asc' },
  });
}

export async function getDepartureById(id: string) {
  const departure = await prisma.departure.findUnique({
    where: { id },
    include: departureDetails,
  });

  if (!departure) {
    throw new AppError('Departure not found.', 404);
  }

  return departure;
}

export async function createDeparture(input: CreateDepartureInput) {
  validateTimes(input.departureTime, input.arrivalTime);

  try {
    return await prisma.departure.create({
      data: {
        trainId: input.trainId,
        departureTime: input.departureTime,
        arrivalTime: input.arrivalTime,
      },
      include: departureDetails,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new AppError('Train not found.', 404);
    }

    throw error;
  }
}

export async function updateDeparture(
  id: string,
  input: UpdateDepartureInput,
) {
  const data: Prisma.DepartureUpdateInput = {};

  if (input.departureTime !== undefined) {
    data.departureTime = input.departureTime;
  }

  if (input.arrivalTime !== undefined) {
    data.arrivalTime = input.arrivalTime;
  }

  if (input.departureTime !== undefined || input.arrivalTime !== undefined) {
    const current = await prisma.departure.findUnique({
      where: { id },
      select: {
        departureTime: true,
        arrivalTime: true,
      },
    });

    if (!current) {
      throw new AppError('Departure not found.', 404);
    }

    validateTimes(
      input.departureTime ?? current.departureTime,
      input.arrivalTime ?? current.arrivalTime,
    );
  }

  if (input.status !== undefined) {
    data.status = input.status;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError(
      'At least one departure field must be provided.',
      400,
    );
  }

  try {
    return await prisma.departure.update({
      where: { id },
      data,
      include: departureDetails,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError('Departure not found.', 404);
    }

    throw error;
  }
}

export async function deleteDeparture(id: string) {
  try {
    return await prisma.departure.delete({
      where: { id },
      include: departureDetails,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError('Departure not found.', 404);
    }

    throw error;
  }
}

function validateTimes(departureTime: Date, arrivalTime: Date) {
  if (
    Number.isNaN(departureTime.getTime()) ||
    Number.isNaN(arrivalTime.getTime())
  ) {
    throw new AppError('Departure and arrival times must be valid dates.', 400);
  }

  if (arrivalTime <= departureTime) {
    throw new AppError('Arrival time must be after departure time.', 400);
  }
}
