import { Prisma, TrainStatus } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';

export type TrainFilters = {
  name?: string;
  status?: TrainStatus;
};

export type CreateTrainInput = {
  name: string;
  seatNumbers: string[];
};

export type UpdateTrainInput = {
  name?: string;
  status?: TrainStatus;
};

const trainDetails = {
  seats: {
    orderBy: { seatNumber: 'asc' as const },
  },
  departures: {
    orderBy: { departureTime: 'asc' as const },
  },
};

export async function listTrains(filters: TrainFilters = {}) {
  const where: Prisma.TrainWhereInput = {};

  if (filters.name) {
    where.name = {
      contains: filters.name,
      mode: 'insensitive',
    };
  }

  if (filters.status) {
    where.status = filters.status;
  }

  return prisma.train.findMany({
    where,
    orderBy: { name: 'asc' },
  });
}

export async function getTrainById(id: string) {
  const train = await prisma.train.findUnique({
    where: { id },
    include: trainDetails,
  });

  if (!train) {
    throw new AppError('Train not found.', 404);
  }

  return train;
}

export async function createTrain(input: CreateTrainInput) {
  const name = input.name.trim();
  const seatNumbers = input.seatNumbers.map((seatNumber) => seatNumber.trim());

  validateName(name);
  validateSeatNumbers(seatNumbers);

  return prisma.train.create({
    data: {
      name,
      seats: {
        create: seatNumbers.map((seatNumber) => ({ seatNumber })),
      },
    },
    include: trainDetails,
  });
}

export async function updateTrain(id: string, input: UpdateTrainInput) {
  const data: Prisma.TrainUpdateInput = {};

  if (input.name !== undefined) {
    const name = input.name.trim();
    validateName(name);
    data.name = name;
  }

  if (input.status !== undefined) {
    data.status = input.status;
  }

  if (Object.keys(data).length === 0) {
    throw new AppError('At least one train field must be provided.', 400);
  }

  try {
    return await prisma.train.update({
      where: { id },
      data,
      include: trainDetails,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError('Train not found.', 404);
    }

    throw error;
  }
}

export async function deactivateTrain(id: string) {
  return updateTrain(id, { status: TrainStatus.INACTIVE });
}

export async function activateTrain(id: string) {
  return updateTrain(id, { status: TrainStatus.ACTIVE });
}

export async function deleteTrain(id: string) {
  try {
    return await prisma.train.delete({
      where: { id },
      include: trainDetails,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError('Train not found.', 404);
    }

    throw error;
  }
}

function validateName(name: string) {
  if (name.length === 0) {
    throw new AppError('Train name is required.', 400);
  }
}

function validateSeatNumbers(seatNumbers: string[]) {
  if (
    seatNumbers.length === 0 ||
    seatNumbers.some((seatNumber) => seatNumber.length === 0)
  ) {
    throw new AppError('At least one non-empty seat number is required.', 400);
  }

  if (new Set(seatNumbers).size !== seatNumbers.length) {
    throw new AppError('Seat numbers must be unique.', 400);
  }
}
