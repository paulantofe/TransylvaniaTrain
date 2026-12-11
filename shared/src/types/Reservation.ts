export enum ReservationStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  USED = 'USED',
  EXPIRED = 'EXPIRED',
}

export type Reservation = {
  id: string;
  bookingId: string;
  seatId: string;
  passengerId: string;
  departureId: string;
  qrToken: string;
  status: ReservationStatus;
  expiresAt: string;
  usedAt?: string;
  createdAt: string;
};
