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
  seatCount?: number;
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

  const trains = await prisma.train.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { seats: true },
      },
    },
  });

  return trains.map(({ _count, ...train }) => ({
    ...train,
    seatCount: _count.seats,
  }));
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

  if (input.seatCount !== undefined) {
    if (!Number.isInteger(input.seatCount) || input.seatCount < 1) {
      throw new AppError('Seat count must be a positive whole number.', 400);
    }
  }

  if (Object.keys(data).length === 0 && input.seatCount === undefined) {
    throw new AppError('At least one train field must be provided.', 400);
  }

  try {
    return await prisma.$transaction(async (transaction) => {
      const currentTrain = await transaction.train.findUnique({
        where: { id },
        include: {
          seats: {
            include: {
              _count: {
                select: { reservations: true },
              },
            },
          },
        },
      });

      if (!currentTrain) {
        throw new AppError('Train not found.', 404);
      }

      if (input.seatCount !== undefined) {
        await resizeSeats(
          transaction,
          currentTrain.id,
          currentTrain.seats,
          input.seatCount,
        );
      }

      return transaction.train.update({
        where: { id },
        data,
        include: trainDetails,
      });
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

async function resizeSeats(
  transaction: Prisma.TransactionClient,
  trainId: string,
  currentSeats: Array<{
    id: string;
    trainId: string;
    seatNumber: string;
    _count: { reservations: number };
  }>,
  seatCount: number,
) {
  const seats = [...currentSeats].sort((first, second) =>
    first.seatNumber.localeCompare(second.seatNumber, undefined, {
      numeric: true,
    }),
  );

  if (seatCount < seats.length) {
    const seatsToRemove = seats.slice(seatCount);
    if (seatsToRemove.some((seat) => seat._count.reservations > 0)) {
      throw new AppError(
        'Cannot reduce the seat count because seats to be removed have reservations.',
        409,
      );
    }

    await transaction.seat.deleteMany({
      where: { id: { in: seatsToRemove.map((seat) => seat.id) } },
    });
    return;
  }

  if (seatCount > seats.length) {
    const existingNumbers = new Set(seats.map((seat) => seat.seatNumber));
    const newSeatNumbers: string[] = [];
    let nextSeatNumber = 1;

    while (seats.length + newSeatNumbers.length < seatCount) {
      const seatNumber = String(nextSeatNumber);
      if (!existingNumbers.has(seatNumber)) {
        newSeatNumbers.push(seatNumber);
      }
      nextSeatNumber += 1;
    }

    await transaction.seat.createMany({
      data: newSeatNumbers.map((seatNumber) => ({
        trainId,
        seatNumber,
      })),
    });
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
