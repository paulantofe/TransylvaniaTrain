export enum ReservationStatus {
  USED = 'USED',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

export type Reservation = {
  id: string;
  seatId: string;
  passengerId: string;
  bookedByUserId?: string;
  departureId: string;
  qrToken: string;
  status: ReservationStatus;
  createdAt: string;
};
