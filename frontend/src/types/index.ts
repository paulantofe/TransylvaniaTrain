export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult {
  user: AuthUser;
  token: string;
}

export type TrainStatus = 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';

export interface Train {
  id: string;
  name: string;
  status: TrainStatus;
  createdAt: string;
  updatedAt: string;
  seatCount?: number;
  seats?: TrainSeat[];
  departures?: TrainDeparture[];
}

export interface TrainSeat {
  id: string;
  number: string;
}

export interface TrainDeparture {
  id: string;
  departureTime: string;
}
export interface Departure {
  id: string;
  trainId: string;
  departureTime: string;
  arrivalTime: string;
  status: 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';
  train?: {
    id: string;
    name: string;
    status: TrainStatus;
  };
  reservations?: Array<{
    id: string;
    seatId: string;
    status: 'CONFIRMED' | 'CANCELLED' | 'USED' | 'EXPIRED';
  }>;
}

export interface SeatItem {
  id: string;
  trainId: string;
  seatNumber?: string;
  number?: string;
}

export interface Passenger {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ReservationItem {
  id: string;
  bookingId: string;
  passengerId: string;
  departureId: string;
  seatId: string;
  qrToken: string;
  status: 'CONFIRMED' | 'CANCELLED' | 'USED' | 'EXPIRED';
  expiresAt: string;
  seat?: {
    id: string;
    seatNumber?: string;
    number?: string;
  };
  departure?: Departure;
  passenger?: Passenger;
}

export interface Booking {
  id: string;
  userId?: string | null;
  createdAt: string;
  reservations: ReservationItem[];
}