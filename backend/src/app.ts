import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { authRouter } from './routes/auth.routes.js';
import { bookingRouter } from './routes/booking.routes.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { departureRouter } from './routes/departure.routes.js';
import { healthRouter } from './routes/health.routes.js';
import { passengerRouter } from './routes/passenger.routes.js';
import { reservationRouter } from './routes/reservation.routes.js';
import { seatRouter } from './routes/seat.routes.js';
import { trainRouter } from './routes/train.routes.js';
import { userRouter } from './routes/user.routes.js';

// Assemble the Express application without starting the network listener.
export function createApp() {
  const app = express();

  app.use(cors({ origin: env.frontendOrigin }));
  app.use(express.json());
  app.use('/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/trains', trainRouter);
  app.use('/api/users', userRouter);
  app.use('/api/departures', departureRouter);
  app.use('/api/passengers', passengerRouter);
  app.use('/api/seats', seatRouter);
  app.use('/api/bookings', bookingRouter);
  app.use('/api/reservations', reservationRouter);
  app.use(errorMiddleware);

  return app;
}
