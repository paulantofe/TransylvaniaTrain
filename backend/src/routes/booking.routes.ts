import { Router } from 'express';
import {
  cancelReservation,
  createBooking,
  getBookingById,
  getBookings,
} from '../controllers/booking.controller.js';

export const bookingRouter = Router();

bookingRouter.get('/', getBookings);
bookingRouter.get('/:id', getBookingById);
bookingRouter.post('/', createBooking);
bookingRouter.post('/reservations/:id/cancel', cancelReservation);
