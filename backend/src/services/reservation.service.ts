import { DepartureStatus, Prisma, ReservationStatus } from '@prisma/client';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';
import { generateQrSvg } from './qr.service.js';

const reservationDetails = {
  booking: {
    select: {
      id: true,
      userId: true,
    },
  },
  passenger: true,
  departure: {
    include: {
      train: true,
    },
  },
  seat: true,
} as const;

export async function getReservationById(id: string) {
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: reservationDetails,
  });

  if (!reservation) {
    throw new AppError('Reservation not found.', 404);
  }

  return reservation;
}

export async function getReservationQrSvg(id: string) {
  const reservation = await getReservationById(id);
  return generateQrSvg(reservation.qrToken);
}

export async function getReservationQrSvgByToken(qrToken: string) {
  const reservation = await prisma.reservation.findUnique({
    where: { qrToken },
    select: { id: true },
  });

  if (!reservation) {
    throw new AppError('Reservation QR code is invalid.', 404);
  }

  return generateQrSvg(qrToken);
}

export async function cancelReservation(id: string) {
  try {
    return await prisma.reservation.update({
      where: { id, status: ReservationStatus.CONFIRMED },
      data: { status: ReservationStatus.CANCELLED },
      include: reservationDetails,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new AppError('Confirmed reservation not found.', 404);
    }

    throw error;
  }
}

export async function validateReservationQr(qrToken: string) {
  const reservation = await prisma.reservation.findUnique({
    where: { qrToken },
    include: reservationDetails,
  });

  if (!reservation) {
    throw new AppError('Reservation QR code is invalid.', 404);
  }
  if (reservation.status === ReservationStatus.USED) {
    throw new AppError('Reservation has already been used.', 409);
  }
  if (reservation.status === ReservationStatus.CANCELLED) {
    throw new AppError('Reservation has been cancelled.', 409);
  }
  if (
    reservation.status === ReservationStatus.EXPIRED ||
    reservation.expiresAt <= new Date()
  ) {
    if (reservation.status === ReservationStatus.CONFIRMED) {
      await prisma.reservation.update({
        where: { id: reservation.id },
        data: { status: ReservationStatus.EXPIRED },
      });
    }
    throw new AppError('Reservation has expired.', 410);
  }
  if (reservation.departure.status !== DepartureStatus.SCHEDULED) {
    throw new AppError(
      'Reservation cannot be used for this departure status.',
      409,
    );
  }

  const update = await prisma.reservation.updateMany({
    where: {
      id: reservation.id,
      status: ReservationStatus.CONFIRMED,
    },
    data: {
      status: ReservationStatus.USED,
      usedAt: new Date(),
    },
  });

  if (update.count !== 1) {
    throw new AppError('Reservation state changed; scan it again.', 409);
  }

  return getReservationById(reservation.id);
}
