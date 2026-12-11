export enum TrainStatus {
  ACTIVE = 'ACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  INACTIVE = 'INACTIVE',
}

export type Train = {
  id: string;
  name: string;
  seatCount: number;
  status: TrainStatus;
};
