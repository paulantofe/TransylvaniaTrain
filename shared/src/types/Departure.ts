export enum DepartureStatus {
  SCHEDULED = 'SCHEDULED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export type Departure = {
  id: string;
  trainId: string;
  departureTime: string;
  arrivalTime: string;
  status: DepartureStatus;
};
