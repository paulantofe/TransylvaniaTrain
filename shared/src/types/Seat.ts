export enum SeatStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
}

export type Seat = {
  id: string;
  seatNumber: string;
  departureId: string;
  status: SeatStatus;
  passengerId?: string;
};
