import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { promisify } from 'node:util';

const prisma = new PrismaClient();
const scrypt = promisify(scryptCallback);

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt.toString('hex')}:${derivedKey.toString('hex')}`;
}

function dateAt(daysFromToday: number, hour: number, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function minutesAfter(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

async function main() {
  const trainOne = await prisma.train.upsert({
    where: { id: 'train-1' },
    update: {
      name: 'Castle Shuttle 1',
      status: 'ACTIVE',
    },
    create: {
      id: 'train-1',
      name: 'Castle Shuttle 1',
      status: 'ACTIVE',
    },
  });

  const trainTwo = await prisma.train.upsert({
    where: { id: 'train-2' },
    update: {
      name: 'Castle Shuttle 2',
      status: 'ACTIVE',
    },
    create: {
      id: 'train-2',
      name: 'Castle Shuttle 2',
      status: 'ACTIVE',
    },
  });

  for (const [train, seatNumbers] of [
    [trainOne, ['1', '2', '3', '4', '5']],
    [trainTwo, ['1', '2', '3', '4', '5']],
  ] as const) {
    for (const seatNumber of seatNumbers) {
      await prisma.seat.upsert({
        where: {
          trainId_seatNumber: {
            trainId: train.id,
            seatNumber,
          },
        },
        update: {},
        create: {
          id: `${train.id}-seat-${seatNumber}`,
          trainId: train.id,
          seatNumber,
        },
      });
    }
  }

  const tomorrowMorning = dateAt(1, 8);
  const tomorrowNine = dateAt(1, 9);
  const tomorrowEightThirty = dateAt(1, 8, 30);
  const yesterdayMorning = dateAt(-1, 8);

  const departureOne = await prisma.departure.upsert({
    where: { id: 'departure-1' },
    update: {
      trainId: trainOne.id,
      departureTime: tomorrowMorning,
      arrivalTime: minutesAfter(tomorrowMorning, 20),
      status: 'SCHEDULED',
    },
    create: {
      id: 'departure-1',
      trainId: trainOne.id,
      departureTime: tomorrowMorning,
      arrivalTime: minutesAfter(tomorrowMorning, 20),
      status: 'SCHEDULED',
    },
  });

  const departureTwo = await prisma.departure.upsert({
    where: { id: 'departure-2' },
    update: {
      trainId: trainOne.id,
      departureTime: tomorrowNine,
      arrivalTime: minutesAfter(tomorrowNine, 20),
      status: 'SCHEDULED',
    },
    create: {
      id: 'departure-2',
      trainId: trainOne.id,
      departureTime: tomorrowNine,
      arrivalTime: minutesAfter(tomorrowNine, 20),
      status: 'SCHEDULED',
    },
  });

  const departureThree = await prisma.departure.upsert({
    where: { id: 'departure-3' },
    update: {
      trainId: trainTwo.id,
      departureTime: tomorrowEightThirty,
      arrivalTime: minutesAfter(tomorrowEightThirty, 20),
      status: 'SCHEDULED',
    },
    create: {
      id: 'departure-3',
      trainId: trainTwo.id,
      departureTime: tomorrowEightThirty,
      arrivalTime: minutesAfter(tomorrowEightThirty, 20),
      status: 'SCHEDULED',
    },
  });

  const departureFour = await prisma.departure.upsert({
    where: { id: 'departure-4' },
    update: {
      trainId: trainTwo.id,
      departureTime: yesterdayMorning,
      arrivalTime: minutesAfter(yesterdayMorning, 20),
      status: 'COMPLETED',
    },
    create: {
      id: 'departure-4',
      trainId: trainTwo.id,
      departureTime: yesterdayMorning,
      arrivalTime: minutesAfter(yesterdayMorning, 20),
      status: 'COMPLETED',
    },
  });

  const admin = await prisma.user.upsert({
    where: { id: 'user-admin' },
    update: {},
    create: {
      id: 'user-admin',
      firstName: 'Alex',
      lastName: 'Administrator',
      email: 'admin@transylvaniatrain.local',
      passwordHash: await hashPassword('change-me'),
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.upsert({
    where: { id: 'user-customer' },
    update: {},
    create: {
      id: 'user-customer',
      firstName: 'Maria',
      lastName: 'Customer',
      email: 'maria@transylvaniatrain.local',
      passwordHash: await hashPassword('change-me'),
      role: 'CUSTOMER',
    },
  });

  const passengerOne = await prisma.passenger.upsert({
    where: { id: 'passenger-1' },
    update: {},
    create: {
      id: 'passenger-1',
      firstName: 'Maria',
      lastName: 'Customer',
      email: 'maria@transylvaniatrain.local',
    },
  });

  const passengerTwo = await prisma.passenger.upsert({
    where: { id: 'passenger-2' },
    update: {},
    create: {
      id: 'passenger-2',
      firstName: 'Andrei',
      lastName: 'Passenger',
      email: 'andrei@transylvaniatrain.local',
    },
  });

  const passengerThree = await prisma.passenger.upsert({
    where: { id: 'passenger-3' },
    update: {},
    create: {
      id: 'passenger-3',
      firstName: 'Ioana',
      lastName: 'Guest',
      email: 'ioana@transylvaniatrain.local',
    },
  });

  const passengerFour = await prisma.passenger.upsert({
    where: { id: 'passenger-4' },
    update: {},
    create: {
      id: 'passenger-4',
      firstName: 'Victor',
      lastName: 'Used',
      email: 'victor@transylvaniatrain.local',
    },
  });

  const accountBooking = await prisma.booking.upsert({
    where: { id: 'booking-account' },
    update: { userId: customer.id },
    create: {
      id: 'booking-account',
      userId: customer.id,
    },
  });

  const guestBooking = await prisma.booking.upsert({
    where: { id: 'booking-guest' },
    update: { userId: null },
    create: {
      id: 'booking-guest',
    },
  });

  const completedBooking = await prisma.booking.upsert({
    where: { id: 'booking-completed' },
    update: { userId: admin.id },
    create: {
      id: 'booking-completed',
      userId: admin.id,
    },
  });

  const departureOneExpiry = minutesAfter(departureOne.arrivalTime, 15);
  const departureThreeExpiry = minutesAfter(departureThree.arrivalTime, 15);
  const departureFourExpiry = minutesAfter(departureFour.arrivalTime, 15);

  await prisma.reservation.upsert({
    where: { id: 'reservation-1' },
    update: {
      bookingId: accountBooking.id,
      passengerId: passengerOne.id,
      departureId: departureOne.id,
      seatId: `${trainOne.id}-seat-1`,
      qrToken: 'qr-token-confirmed-1',
      status: 'CONFIRMED',
      expiresAt: departureOneExpiry,
      usedAt: null,
    },
    create: {
      id: 'reservation-1',
      bookingId: accountBooking.id,
      passengerId: passengerOne.id,
      departureId: departureOne.id,
      seatId: `${trainOne.id}-seat-1`,
      qrToken: 'qr-token-confirmed-1',
      status: 'CONFIRMED',
      expiresAt: departureOneExpiry,
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'reservation-2' },
    update: {
      bookingId: accountBooking.id,
      passengerId: passengerTwo.id,
      departureId: departureOne.id,
      seatId: `${trainOne.id}-seat-2`,
      qrToken: 'qr-token-confirmed-2',
      status: 'CONFIRMED',
      expiresAt: departureOneExpiry,
      usedAt: null,
    },
    create: {
      id: 'reservation-2',
      bookingId: accountBooking.id,
      passengerId: passengerTwo.id,
      departureId: departureOne.id,
      seatId: `${trainOne.id}-seat-2`,
      qrToken: 'qr-token-confirmed-2',
      status: 'CONFIRMED',
      expiresAt: departureOneExpiry,
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'reservation-3' },
    update: {
      bookingId: guestBooking.id,
      passengerId: passengerThree.id,
      departureId: departureThree.id,
      seatId: `${trainTwo.id}-seat-1`,
      qrToken: 'qr-token-guest-1',
      status: 'CONFIRMED',
      expiresAt: departureThreeExpiry,
      usedAt: null,
    },
    create: {
      id: 'reservation-3',
      bookingId: guestBooking.id,
      passengerId: passengerThree.id,
      departureId: departureThree.id,
      seatId: `${trainTwo.id}-seat-1`,
      qrToken: 'qr-token-guest-1',
      status: 'CONFIRMED',
      expiresAt: departureThreeExpiry,
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'reservation-4' },
    update: {
      bookingId: completedBooking.id,
      passengerId: passengerFour.id,
      departureId: departureFour.id,
      seatId: `${trainTwo.id}-seat-1`,
      qrToken: 'qr-token-used-1',
      status: 'USED',
      expiresAt: departureFourExpiry,
      usedAt: minutesAfter(departureFour.arrivalTime, -5),
    },
    create: {
      id: 'reservation-4',
      bookingId: completedBooking.id,
      passengerId: passengerFour.id,
      departureId: departureFour.id,
      seatId: `${trainTwo.id}-seat-1`,
      qrToken: 'qr-token-used-1',
      status: 'USED',
      expiresAt: departureFourExpiry,
      usedAt: minutesAfter(departureFour.arrivalTime, -5),
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
