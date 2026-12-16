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
